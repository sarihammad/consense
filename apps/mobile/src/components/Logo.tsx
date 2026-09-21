import { Image } from "react-native";

/** The app's "C" icon — used next to the Consense wordmark wherever the app
 *  identifies itself (headers, the sign-in screen), mirroring the web app's
 *  Wordmark component. */
export function Logo({ size = 22 }: { size?: number }) {
  return (
    <Image
      source={require("../../assets/icon.png")}
      style={{ width: size, height: size, borderRadius: size * 0.28 }}
    />
  );
}
