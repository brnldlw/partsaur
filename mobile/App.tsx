import { useCallback, useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  BackHandler,
  Linking,
  Platform,
  RefreshControl,
  ScrollView,
  Share,
  StyleSheet,
  View,
  useColorScheme,
} from "react-native";
import { StatusBar } from "expo-status-bar";
import * as SplashScreen from "expo-splash-screen";
import * as ImagePicker from "expo-image-picker";
import * as Notifications from "expo-notifications";
import * as ExpoLinking from "expo-linking";
import Constants from "expo-constants";
import NetInfo from "@react-native-community/netinfo";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import { WebView, type WebViewMessageEvent, type WebViewNavigation } from "react-native-webview";
import type { ShouldStartLoadRequest, WebViewOpenWindowEvent } from "react-native-webview/lib/WebViewTypes";
import { bootScript, eventScript, parseWebMessage, SCROLL_SCRIPT, type WebMessage } from "./src/bridge";
import { isAppUrl, isAuthRedirect, SITE_URL, toSiteUrl, USER_AGENT_SUFFIX } from "./src/config";
import { OfflineScreen } from "./src/OfflineScreen";
import { getPushStatus, urlFromResponse } from "./src/push";

SplashScreen.preventAutoHideAsync().catch(() => {});

const ANDROID = Platform.OS === "android";
const VERSION = Constants.expoConfig?.version ?? "1.0.0";

export default function App() {
  return (
    <SafeAreaProvider>
      <Main />
    </SafeAreaProvider>
  );
}

function Main() {
  const dark = useColorScheme() === "dark";
  // `WebView<{}>`: the library's default type parameter collapses its props to `never` under TypeScript 6.
  const web = useRef<WebView<{}>>(null);
  const loaded = useRef(false);
  const canGoBack = useRef(false);

  const [startUrl, setStartUrl] = useState<string | null>(null);
  const [offline, setOffline] = useState(false);
  const [atTop, setAtTop] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const send = useCallback((msg: unknown) => web.current?.injectJavaScript(eventScript(msg)), []);

  /** Open a partsaur.com page inside the app (from a link, notification, etc.). */
  const navigate = useCallback((raw: string | null) => {
    const url = toSiteUrl(raw);
    if (!url) return;
    if (loaded.current && web.current) {
      web.current.injectJavaScript(`window.location.href=${JSON.stringify(url)};true;`);
    } else {
      setStartUrl(url);
    }
  }, []);

  // First page: the link or notification that opened the app, else the home page.
  useEffect(() => {
    (async () => {
      const fromLink = toSiteUrl(await ExpoLinking.getInitialURL().catch(() => null));
      const fromPush = toSiteUrl(urlFromResponse(Notifications.getLastNotificationResponse()));
      setStartUrl(fromLink ?? fromPush ?? SITE_URL);
    })();
  }, []);

  // Links tapped while the app is running (login emails, listing links).
  useEffect(() => {
    const sub = ExpoLinking.addEventListener("url", ({ url }) => navigate(url));
    return () => sub.remove();
  }, [navigate]);

  // Notification tapped while the app is running or in the background.
  useEffect(() => {
    const sub = Notifications.addNotificationResponseReceivedListener((r) => navigate(urlFromResponse(r)));
    return () => sub.remove();
  }, [navigate]);

  // Offline screen when the connection drops; reload when it comes back.
  useEffect(
    () =>
      NetInfo.addEventListener((s) => {
        if (s.isConnected === false) setOffline(true);
      }),
    [],
  );

  // Android back button goes back in the website before leaving the app.
  useEffect(() => {
    if (!ANDROID) return;
    const sub = BackHandler.addEventListener("hardwareBackPress", () => {
      if (canGoBack.current && web.current) {
        web.current.goBack();
        return true;
      }
      return false;
    });
    return () => sub.remove();
  }, []);

  const retry = useCallback(async () => {
    const s = await NetInfo.fetch();
    if (s.isConnected === false) return;
    setOffline(false);
    web.current?.reload();
  }, []);

  /** Keep partsaur.com in the app; Stripe, email, phone, maps, etc. open outside it. */
  const onShouldStart = useCallback((req: ShouldStartLoadRequest) => {
    const { url } = req;
    if (/^(about:|data:|blob:|javascript:)/.test(url)) return true;
    if (Platform.OS === "ios" && req.isTopFrame === false) return true; // embedded frames
    if (isAppUrl(url) || isAuthRedirect(url)) return true;
    Linking.openURL(url).catch(() => {});
    return false;
  }, []);

  const pickPhotos = useCallback(
    async (requestId: string, source: "camera" | "library", max: number) => {
      const done = (count: number, error?: string) => send({ type: "photosDone", requestId, count, error });
      try {
        let result: ImagePicker.ImagePickerResult;
        if (source === "camera") {
          const perm = await ImagePicker.requestCameraPermissionsAsync();
          if (!perm.granted) return done(0, "camera_denied");
          result = await ImagePicker.launchCameraAsync({ mediaTypes: ["images"], quality: 0.7, base64: true, exif: false });
        } else {
          const limit = Math.max(1, Math.min(max, 6));
          result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ["images"],
            quality: 0.7,
            base64: true,
            exif: false,
            allowsMultipleSelection: limit > 1,
            selectionLimit: limit,
          });
        }
        if (result.canceled) return done(0);
        let count = 0;
        for (const asset of result.assets.slice(0, max)) {
          if (!asset.base64) continue;
          // With base64 on, the picker returns JPEG data.
          send({ type: "photo", requestId, base64: asset.base64, mimeType: "image/jpeg" });
          count++;
        }
        done(count);
      } catch (e) {
        console.warn("photo pick failed", e);
        done(0, "failed");
      }
    },
    [send],
  );

  const onMessage = useCallback(
    async (raw: string) => {
      const msg: WebMessage | null = parseWebMessage(raw);
      if (!msg) return;
      switch (msg.type) {
        case "scroll":
          setAtTop(msg.atTop);
          break;
        case "pickPhotos":
          await pickPhotos(msg.requestId, msg.source, msg.max);
          break;
        case "share":
          await Share.share(
            ANDROID
              ? { title: msg.title, message: [msg.text, msg.url].filter(Boolean).join(" ") }
              : { title: msg.title, message: msg.text, url: msg.url },
          ).catch(() => {});
          break;
        case "push":
          send(await getPushStatus(Boolean(msg.ask)));
          break;
      }
    },
    [pickPhotos, send],
  );

  if (!startUrl) return null; // splash screen stays up

  const webview = (
    <WebView<{}>
      ref={web}
      source={{ uri: startUrl }}
      style={[styles.web, { backgroundColor: dark ? "#0c0a09" : "#ffffff" }]}
      applicationNameForUserAgent={USER_AGENT_SUFFIX}
      injectedJavaScriptBeforeContentLoaded={bootScript(Platform.OS, VERSION)}
      injectedJavaScript={ANDROID ? SCROLL_SCRIPT : undefined}
      onMessage={(e: WebViewMessageEvent) => onMessage(e.nativeEvent.data)}
      onShouldStartLoadWithRequest={onShouldStart}
      onOpenWindow={(e: WebViewOpenWindowEvent) => {
        // target="_blank" links (e.g. Terms during sign-up) open in the browser so the form isn't lost.
        Linking.openURL(e.nativeEvent.targetUrl).catch(() => {});
      }}
      setSupportMultipleWindows
      onNavigationStateChange={(s: WebViewNavigation) => {
        canGoBack.current = s.canGoBack;
      }}
      onLoadEnd={() => {
        loaded.current = true;
        setRefreshing(false);
        SplashScreen.hideAsync().catch(() => {});
      }}
      onError={() => {
        setOffline(true);
        SplashScreen.hideAsync().catch(() => {});
      }}
      onContentProcessDidTerminate={() => web.current?.reload()}
      onRenderProcessGone={() => web.current?.reload()}
      // Keep sign-in cookies between launches.
      sharedCookiesEnabled
      thirdPartyCookiesEnabled
      domStorageEnabled
      javaScriptEnabled
      // Camera / file inputs and "Use my location".
      allowsInlineMediaPlayback
      mediaCapturePermissionGrantType="grantIfSameHostElsePrompt"
      geolocationEnabled
      // Feel like an app.
      pullToRefreshEnabled
      allowsBackForwardNavigationGestures
      decelerationRate="normal"
      bounces
      overScrollMode="never"
      nestedScrollEnabled
      startInLoadingState
      renderLoading={() => (
        <View style={styles.loading}>
          <ActivityIndicator size="large" color="#ec6a0c" />
        </View>
      )}
      webviewDebuggingEnabled={__DEV__}
    />
  );

  return (
    <SafeAreaView style={[styles.root, { backgroundColor: dark ? "#0c0a09" : "#ffffff" }]} edges={["top", "left", "right", "bottom"]}>
      <StatusBar style={dark ? "light" : "dark"} />
      <View style={[styles.root, offline && styles.hidden]} pointerEvents={offline ? "none" : "auto"}>
        {ANDROID ? (
          // Android WebView has no built-in pull-to-refresh: wrap it, and only allow the pull at the top of the page.
          <ScrollView
            contentContainerStyle={styles.root}
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                enabled={atTop}
                colors={["#ec6a0c"]}
                onRefresh={() => {
                  setRefreshing(true);
                  web.current?.reload();
                }}
              />
            }
          >
            {webview}
          </ScrollView>
        ) : (
          webview
        )}
      </View>
      {offline && (
        <View style={StyleSheet.absoluteFill}>
          <OfflineScreen onRetry={retry} />
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  web: { flex: 1 },
  hidden: { opacity: 0 },
  loading: { ...StyleSheet.absoluteFill, alignItems: "center", justifyContent: "center" },
});
