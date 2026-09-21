import { registerRootComponent } from "expo";
import App from "./App";

// In a release build any uncaught JS error is escalated to a native fatal
// (RCTFatal -> SIGABRT), which is how a failed sign-in call would kill the app.
// Log it and keep running; the screens surface errors themselves.
const defaultHandler = ErrorUtils.getGlobalHandler();
ErrorUtils.setGlobalHandler((error, isFatal) => {
  console.error("Uncaught JS error:", error);
  if (__DEV__) defaultHandler(error, isFatal);
});

registerRootComponent(App);
