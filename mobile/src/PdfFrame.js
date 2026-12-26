import { WebView } from 'react-native-webview';

// Versi Android/iOS: halaman pembaca ditampilkan di WebView
export default function PdfFrame({ uri, onMessage, style }) {
  return (
    <WebView
      source={{ uri }}
      style={style}
      originWhitelist={['*']}
      javaScriptEnabled
      domStorageEnabled
      mixedContentMode="always"
      onMessage={(e) => {
        try { onMessage(JSON.parse(e.nativeEvent.data)); } catch {}
      }}
    />
  );
}
