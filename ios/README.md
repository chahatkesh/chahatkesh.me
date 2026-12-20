# Admin iOS app

Native SwiftUI client for the portfolio admin portal. This is a separate Xcode build. It is not compiled by `pnpm build` or Vercel.

The app always talks to `https://www.chahatkesh.me`, including when you run it locally.

## Install on your iPhone without the App Store

You do not need a paid Apple Developer Program membership. A free Apple ID is enough for a personal install. The app stays small because it is a native SwiftUI client with no extra packages, and photos are compressed before upload.

1. On the Mac, open **Xcode → Settings → Apple Accounts** and sign in with your Apple ID. A free account appears as a **Personal Team**.
2. Open `ios/Admin.xcodeproj`.
3. Select the **Admin** target → **Signing & Capabilities**. Turn on **Automatically manage signing** and choose your team.
4. Connect the iPhone with a cable, unlock it, and tap **Trust** if asked.
5. On the iPhone, open **Settings → Privacy & Security → Developer Mode**, turn it on, and restart. Developer Mode appears only after the phone has been paired with Xcode. Official steps: [Enabling Developer Mode on a device](https://developer.apple.com/documentation/xcode/enabling-developer-mode-on-a-device).
6. In Xcode, choose your iPhone as the run destination and press **Run**. The shared scheme already builds **Release**, which is optimized and stripped so the installed app feels lighter than a Debug cable build.
7. If the phone says the developer is untrusted, open **Settings → General → VPN & Device Management**, tap your Apple ID, then **Trust**.
8. After the first install you can unplug the cable and open **Admin** from the Home Screen.

### Free-account limits

Apple’s free Personal Team limits, from [Developer account overview](https://developer.apple.com/help/account/basics/about-your-developer-account/):

- The install expires after **7 days**. Plug in, open Xcode, and press Run again.
- Up to **3** sideloaded apps on the device.
- Up to **3** registered devices.

A paid membership is only needed for TestFlight, App Store distribution, or a longer-lived install.

### Keep storage small

- Use the Release scheme for daily use. Debug builds keep extra runtime checks and feel heavier.
- The app keeps the last habits, gym, and library lists on disk so screens can open immediately, then refreshes from the server. Thumbnails are cached on disk as well. Full photos stay on the server.
- To clear leftover data: delete the app from the Home Screen, then install again from Xcode.
- Xcode itself uses Mac disk space for Derived Data. That does not live on the iPhone.

## Sign in

Use the same admin username and password as `/admin`. The app stores the session token in the Keychain and can unlock with Face ID after the first login.

## Keep in sync

If the web admin portal changes, update this app in the same change. The reverse is also required. If you change this app, also update the related Markdown files. See the root [`AGENTS.md`](../AGENTS.md), [`ios/AGENTS.md`](AGENTS.md), and [`docs/ADMIN_PLATFORM.md`](../docs/ADMIN_PLATFORM.md).
