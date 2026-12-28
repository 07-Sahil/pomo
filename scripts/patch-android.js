const fs = require('fs');
const path = require('path');

const manifestPath = path.join(__dirname, '..', 'android', 'app', 'src', 'main', 'AndroidManifest.xml');
if (!fs.existsSync(manifestPath)) {
  console.error('AndroidManifest.xml not found at:', manifestPath);
  process.exit(1);
}

let xml = fs.readFileSync(manifestPath, 'utf8');
const permissions = [
  '<uses-permission android:name="android.permission.POST_NOTIFICATIONS" />',
  '<uses-permission android:name="android.permission.WAKE_LOCK" />'
];
for (const perm of permissions) {
  const m = perm.match(/android:name="([^"]+)"/);
  if (m && !xml.includes(m[1])) {
    xml = xml.replace('</manifest>', `    ${perm}\n</manifest>`);
  }
}
fs.writeFileSync(manifestPath, xml, 'utf8');

// Keep screen awake inside MainActivity while studying
const mainActDir = path.join(__dirname, '..', 'android', 'app', 'src', 'main', 'java', 'com', 'cockroachlibrary', 'focus');
const mainActPath = path.join(mainActDir, 'MainActivity.java');
if (fs.existsSync(mainActPath)) {
  let java = fs.readFileSync(mainActPath, 'utf8');
  if (!java.includes('FLAG_KEEP_SCREEN_ON')) {
    java = java.replace(
      'public class MainActivity extends BridgeActivity {}',
      `import android.os.Bundle;
import android.view.WindowManager;

public class MainActivity extends BridgeActivity {
    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
    }
}`
    );
    fs.writeFileSync(mainActPath, java, 'utf8');
  }
}
console.log('Patched Android project for Cockroach Library Focus (keep screen on + notifications).');
