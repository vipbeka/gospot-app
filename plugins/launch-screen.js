const { IOSConfig, WarningAggregator, withAppDelegate, withDangerousMod } = require('expo/config-plugins');
const fs = require('fs');
const path = require('path');

const PICTURE = 'assets/brand/splash-screen-en-1290.png';
const COLOUR = 'SplashScreenBackground';
/** #35103F, the night of the identity. */
const night = { red: '0.207843', green: '0.062745', blue: '0.247059', alpha: '1.000' };

const info = { version: 1, author: 'expo' };

const imageSet = { images: [{ idiom: 'universal', filename: path.basename(PICTURE) }], info };

const colorSet = {
  colors: [{ idiom: 'universal', color: { 'color-space': 'srgb', components: night } }],
  info,
};

const edges = ['top', 'bottom', 'leading', 'trailing']
  .map(
    (edge) =>
      `<constraint firstItem="EXPO-SplashScreen" firstAttribute="${edge}" secondItem="EXPO-ContainerView" secondAttribute="${edge}" id="GOSPOT-${edge}"/>`,
  )
  .join('\n                            ');

/** The storyboard of the Expo template, with the picture edge to edge on night. */
const storyboard = `<?xml version="1.0" encoding="UTF-8"?>
<document type="com.apple.InterfaceBuilder3.CocoaTouch.Storyboard.XIB" version="3.0" toolsVersion="24093.7" targetRuntime="iOS.CocoaTouch" propertyAccessControl="none" useAutolayout="YES" launchScreen="YES" useTraitCollections="YES" useSafeAreas="YES" colorMatched="YES" initialViewController="EXPO-VIEWCONTROLLER-1">
    <device id="retina6_12" orientation="portrait" appearance="light"/>
    <dependencies>
        <deployment identifier="iOS"/>
        <plugIn identifier="com.apple.InterfaceBuilder.IBCocoaTouchPlugin" version="24053.1"/>
        <capability name="Named colors" minToolsVersion="9.0"/>
        <capability name="documents saved in the Xcode 8 format" minToolsVersion="8.0"/>
    </dependencies>
    <scenes>
        <scene sceneID="EXPO-SCENE-1">
            <objects>
                <viewController storyboardIdentifier="SplashScreenViewController" id="EXPO-VIEWCONTROLLER-1" sceneMemberID="viewController">
                    <view key="view" userInteractionEnabled="NO" contentMode="scaleToFill" insetsLayoutMarginsFromSafeArea="NO" id="EXPO-ContainerView" userLabel="ContainerView">
                        <rect key="frame" x="0.0" y="0.0" width="393" height="852"/>
                        <autoresizingMask key="autoresizingMask" widthSizable="YES" heightSizable="YES"/>
                        <subviews>
                            <imageView clipsSubviews="YES" userInteractionEnabled="NO" contentMode="scaleAspectFill" horizontalHuggingPriority="251" verticalHuggingPriority="251" image="SplashScreen" translatesAutoresizingMaskIntoConstraints="NO" id="EXPO-SplashScreen" userLabel="SplashScreen">
                                <rect key="frame" x="0.0" y="0.0" width="393" height="852"/>
                            </imageView>
                        </subviews>
                        <color key="backgroundColor" name="${COLOUR}"/>
                        <constraints>
                            ${edges}
                        </constraints>
                    </view>
                </viewController>
                <placeholder placeholderIdentifier="IBFirstResponder" id="EXPO-PLACEHOLDER-1" userLabel="First Responder" sceneMemberID="firstResponder"/>
            </objects>
            <point key="canvasLocation" x="0.0" y="0.0"/>
        </scene>
    </scenes>
    <resources>
        <image name="SplashScreen" width="1290" height="2796"/>
        <namedColor name="${COLOUR}">
            <color red="${night.red}" green="${night.green}" blue="${night.blue}" alpha="1" colorSpace="custom" customColorSpace="sRGB"/>
        </namedColor>
    </resources>
</document>
`;

const withLaunchFiles = (config) =>
  withDangerousMod(config, [
    'ios',
    (config) => {
      const { projectRoot } = config.modRequest;
      const target = IOSConfig.Paths.getSourceRoot(projectRoot);
      const write = (file, content) => {
        fs.mkdirSync(path.dirname(file), { recursive: true });
        fs.writeFileSync(file, content);
      };
      const inCatalog = (...parts) => path.join(target, 'Images.xcassets', ...parts);

      write(path.join(target, 'SplashScreen.storyboard'), storyboard);
      write(inCatalog(`${COLOUR}.colorset`, 'Contents.json'), JSON.stringify(colorSet, null, 2));
      write(inCatalog('SplashScreen.imageset', 'Contents.json'), JSON.stringify(imageSet, null, 2));
      fs.copyFileSync(path.join(projectRoot, PICTURE), inCatalog('SplashScreen.imageset', path.basename(PICTURE)));
      return config;
    },
  ]);

const DELEGATE = 'class ReactNativeDelegate: ExpoReactNativeFactoryDelegate {\n';

/** Without it the window is plain white between the launch screen and the first frame. */
const customize = `  override func customize(_ rootView: UIView) {
    super.customize(rootView)
    rootView.backgroundColor = UIColor(named: "${COLOUR}")
    guard let launch = UIStoryboard(name: "SplashScreen", bundle: nil).instantiateInitialViewController()?.view else {
      return
    }
    launch.frame = rootView.bounds
    launch.autoresizingMask = [.flexibleWidth, .flexibleHeight]
    rootView.insertSubview(launch, at: 0)
    launch.perform(#selector(UIView.removeFromSuperview), with: nil, afterDelay: 10)
  }

`;

const withLaunchPictureHeld = (config) =>
  withAppDelegate(config, (config) => {
    const { contents } = config.modResults;
    if (contents.includes(COLOUR)) return config;
    if (contents.includes(DELEGATE)) {
      config.modResults.contents = contents.replace(DELEGATE, DELEGATE + customize);
    } else {
      WarningAggregator.addWarningIOS('launch-screen', 'AppDelegate has changed, so the launch picture is not held.');
    }
    return config;
  });

/** The launch screen of the identity on iPhone. It is static. */
module.exports = (config) => withLaunchPictureHeld(withLaunchFiles(config));
