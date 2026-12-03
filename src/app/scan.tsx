import { PrimaryButton } from "@/components/PrimaryButton";
import { SecondaryButton } from "@/components/SecondaryButton";
import { colors } from "@/constants/colors";
import { readSetIdFromQRCode } from "@/utils/readSetIdFromQrCode";
import {
  BarcodeScanningResult,
  CameraView,
  useCameraPermissions,
} from "expo-camera";
import { useRouter } from "expo-router";
import { useRef, useState } from "react";
import { Linking, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function ScanScreen() {
  const router = useRouter();
  const [permission, requestPermission] = useCameraPermissions();
  const [hasScanned, setHasScanned] = useState<boolean>(false);
  const [isUnknownCode, setIsUnknownCode] = useState<boolean>(false);
  const hasScannedRef = useRef<boolean>(false);

  function chooseFromList() {
    router.replace("/sets");
  }

  function openPhoneSettings() {
    Linking.openSettings();
  }

  function handleBarcodeScanned(scanResult: BarcodeScanningResult) {
    if (hasScannedRef.current) {
      return;
    }

    hasScannedRef.current = true;
    setHasScanned(true);

    const setId = readSetIdFromQRCode(scanResult.data);

    if (setId === null) {
      setIsUnknownCode(true);
      return;
    }

    router.replace({ pathname: "/quiz", params: { setId: setId } });
  }

  function scanAgain() {
    hasScannedRef.current = false;
    setIsUnknownCode(false);
    setHasScanned(false);
  }

  if (permission === null) {
    return (
      <SafeAreaView style={styles.container}>
        <Text style={styles.bodyText}>Einen Moment ...</Text>
      </SafeAreaView>
    );
  }

  if (permission.granted) {
    return (
      <SafeAreaView style={styles.container} edges={["bottom"]}>
        <View style={styles.scanArea}>
          <CameraView
            style={styles.camera}
            facing="back"
            barcodeScannerSettings={{ barcodeTypes: ["qr"] }}
            onBarcodeScanned={hasScanned ? undefined : handleBarcodeScanned}
            accessibilityLabel="Kamerabild zum Scannen eines QR-Codes"
          />
          {isUnknownCode ? (
            <View style={styles.messageBox}>
              <Text style={styles.messageTitle}>
                Diesen Code kennt CyberCheck nicht.
              </Text>
              <Text style={styles.messageText}>
                Vielleicht ist es ein anderer QR-Code. Versuch es noch einmal
                oder wähle das Fragenset aus der Liste.
              </Text>
              <View style={styles.buttonGroup}>
                <PrimaryButton label="Nochmal scannen" onPress={scanAgain} />
                <SecondaryButton
                  label="Aus der Liste wählen"
                  onPress={chooseFromList}
                />
              </View>
            </View>
          ) : (
            <View style={styles.hintBox}>
              <Text style={styles.hintText}>
                Halte die Kamera auf den QR-Code für dein Fragenset.
              </Text>
              <SecondaryButton
                label="Lieber aus der Liste wählen"
                onPress={chooseFromList}
              />
            </View>
          )}
        </View>
      </SafeAreaView>
    );
  }

  const isPermissionBlocked = permission.canAskAgain === false;

  if (isPermissionBlocked) {
    return (
      <SafeAreaView style={styles.container} edges={["bottom"]}>
        <ScrollView
          contentContainerStyle={styles.content}
          contentInsetAdjustmentBehavior="automatic"
        >
          <Text style={styles.title} accessibilityRole="header">
            Die Kamera ist ausgeschaltet
          </Text>
          <Text style={styles.bodyText}>
            Du hast der App den Zugriff auf die Kamera nicht erlaubt. Das ist
            völlig in Ordnung. Du kannst das Fragenset einfach aus der Liste
            wählen.
          </Text>
          <Text style={styles.bodyText}>
            Wenn du doch scannen möchtest, kannst du die Kamera in den
            Einstellungen deines Handys erlauben.
          </Text>

          <View style={styles.buttonGroup}>
            <PrimaryButton
              label="Fragenset aus der Liste wählen"
              onPress={chooseFromList}
            />
            <SecondaryButton
              label="Einstellungen öffnen"
              onPress={openPhoneSettings}
            />
          </View>
        </ScrollView>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={["bottom"]}>
      <ScrollView
        contentContainerStyle={styles.content}
        contentInsetAdjustmentBehavior="automatic"
      >
        <Text style={styles.title} accessibilityRole="header">
          Fragenset scannen
        </Text>
        <Text style={styles.bodyText}>
          Dafür braucht CyberCheck kurz deine Kamera. Das solltest du vorher
          wissen:
        </Text>

        <View style={styles.pointList}>
          <View style={styles.point}>
            <Text style={styles.pointSymbol}>✓</Text>
            <Text style={styles.pointText}>
              Die Kamera liest nur den QR-Code.
            </Text>
          </View>
          <View style={styles.point}>
            <Text style={styles.pointSymbol}>✓</Text>
            <Text style={styles.pointText}>
              Es wird kein Bild gespeichert oder verschickt.
            </Text>
          </View>
          <View style={styles.point}>
            <Text style={styles.pointSymbol}>✓</Text>
            <Text style={styles.pointText}>
              Du kannst die Erlaubnis jederzeit in den Einstellungen
              zurücknehmen.
            </Text>
          </View>
        </View>

        <View style={styles.buttonGroup}>
          <PrimaryButton
            label="Kamera erlauben und scannen"
            onPress={requestPermission}
          />
          <SecondaryButton
            label="Lieber aus der Liste wählen"
            onPress={chooseFromList}
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    padding: 24,
  },
  title: {
    fontSize: 28,
    fontWeight: "bold",
    color: colors.primary,
  },
  bodyText: {
    marginTop: 12,
    fontSize: 17,
    lineHeight: 24,
    color: colors.text,
  },
  pointList: {
    marginTop: 20,
    gap: 14,
  },
  point: {
    flexDirection: "row",
    gap: 12,
  },
  pointSymbol: {
    fontSize: 17,
    fontWeight: "bold",
    color: colors.primary,
  },
  pointText: {
    flex: 1,
    fontSize: 16,
    lineHeight: 22,
    color: colors.text,
  },
  buttonGroup: {
    marginTop: 32,
    gap: 12,
  },
  scanArea: {
    flex: 1,
    padding: 24,
    gap: 16,
  },
  camera: {
    flex: 1,
    borderRadius: 20,
    overflow: "hidden",
  },
  hintBox: {
    gap: 12,
  },
  hintText: {
    fontSize: 16,
    lineHeight: 22,
    textAlign: "center",
    color: colors.text,
  },
  messageBox: {
    padding: 16,
    borderRadius: 16,
    borderWidth: 2,
    borderStyle: "dashed",
    borderColor: colors.neutralBorder,
    backgroundColor: colors.neutralBackground,
  },
  messageTitle: {
    fontSize: 17,
    fontWeight: "600",
    color: colors.text,
  },
  messageText: {
    marginTop: 6,
    fontSize: 15,
    lineHeight: 21,
    color: colors.text,
  },
});
