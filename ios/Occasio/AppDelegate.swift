import UIKit
import React
import React_RCTAppDelegate
import ReactAppDependencyProvider
import OrientationTurbo
import FirebaseCore

@main
class AppDelegate: UIResponder, UIApplicationDelegate {
  var window: UIWindow?

  var reactNativeDelegate: ReactNativeDelegate?
  var reactNativeFactory: RCTReactNativeFactory?

  func application(
    _ application: UIApplication,
    didFinishLaunchingWithOptions launchOptions: [UIApplication.LaunchOptionsKey: Any]? = nil
  ) -> Bool {
    // App Check must be registered before Firebase starts (the app picks its provider from JS).
    // The pod ships no Swift module, so it is reached through the Objective-C runtime.
    if let appCheck = NSClassFromString("RNFBAppCheckModule") {
      _ = (appCheck as AnyObject).perform(NSSelectorFromString("sharedInstance"))
    }
    if FirebaseApp.app() == nil {
      FirebaseApp.configure()
    }

    OrientationTurbo.shared.lockToPortrait()

    let delegate = ReactNativeDelegate()
    let factory = RCTReactNativeFactory(delegate: delegate)
    delegate.dependencyProvider = RCTAppDependencyProvider()

    reactNativeDelegate = delegate
    reactNativeFactory = factory

    // The window is made and React Native is started in SceneDelegate: apps built with the
    // iOS 27 SDK must use the UIScene life cycle or iOS 27 refuses to launch them.
    return true
  }

  func application(
    _ application: UIApplication,
    supportedInterfaceOrientationsFor window: UIWindow?
  ) -> UIInterfaceOrientationMask {
    return OrientationTurbo.shared.getSupportedInterfaceOrientations()
  }
}

/// Makes the app's window and starts React Native in it (UIScene life cycle, required on iOS 27).
final class SceneDelegate: UIResponder, UIWindowSceneDelegate {
  var window: UIWindow?

  func scene(
    _ scene: UIScene,
    willConnectTo session: UISceneSession,
    options connectionOptions: UIScene.ConnectionOptions
  ) {
    guard
      let windowScene = scene as? UIWindowScene,
      let appDelegate = UIApplication.shared.delegate as? AppDelegate,
      let factory = appDelegate.reactNativeFactory
    else { return }

    let window = FixedContentSizeWindow(windowScene: windowScene)
    self.window = window
    // Some libraries still look the window up through the app delegate.
    appDelegate.window = window

    // A cold start from an `occasio://…` link used to arrive in the app's launch options.
    var launchOptions: [UIApplication.LaunchOptionsKey: Any]?
    if let url = connectionOptions.urlContexts.first?.url {
      launchOptions = [.url: url]
    }

    factory.startReactNative(
      withModuleName: "Occasio",
      in: window,
      launchOptions: launchOptions
    )
  }

  /// `occasio://…` links from the home-screen widgets reach React Native's Linking.
  func scene(_ scene: UIScene, openURLContexts URLContexts: Set<UIOpenURLContext>) {
    for context in URLContexts {
      _ = RCTLinkingManager.application(UIApplication.shared, open: context.url, options: [:])
    }
  }
}

class ReactNativeDelegate: RCTDefaultReactNativeFactoryDelegate {
  override func sourceURL(for bridge: RCTBridge) -> URL? {
    self.bundleURL()
  }

  override func bundleURL() -> URL? {
#if DEBUG
    RCTBundleURLProvider.sharedSettings().jsBundleURL(forBundleRoot: "index")
#else
    Bundle.main.url(forResource: "main", withExtension: "jsbundle")
#endif
  }
}
