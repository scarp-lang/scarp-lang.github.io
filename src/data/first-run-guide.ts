/**
 * First-run troubleshooting cards. The reviewed interpreter here is explicit
 * and separate from both the site's historical examples and its download
 * review snapshot. Only commands observed with that interpreter are offered.
 */
export const firstRunReceipt = {
  tag: "v0.0.8-alpha.6",
  version: "0.0.8-alpha.6",
  release: "https://github.com/scarp-lang/scarp/releases/tag/v0.0.8-alpha.6",
  windowsArchive: "scarp-0.0.8-alpha.6-x86_64-pc-windows-msvc.zip",
  windowsArchiveSha256: "727f6c34da45483641f756ef48c2ce6b52713b57ec3c6f1dcb556a319b146942",
  checked: "2026-12-23",
} as const;

export type GuideLanguage = "en" | "hi";
export type TerminalChoice = "powershell" | "posix";
export type LauncherChoice = "path" | "beside";
export type GuideGroup = "setup" | "project" | "tests" | "output";

export interface LocalText {
  readonly en: string;
  readonly hi: string;
}

const tr = (en: string, hi: string): LocalText => ({ en, hi });

export interface GuideCommand {
  readonly id: string;
  readonly args: readonly string[];
  readonly title: LocalText;
  readonly effect: "read-only" | "runs-code";
  readonly context: "extracted" | "project" | "file";
}

export const guideCommands = {
  version: {
    id: "version",
    args: ["version"],
    title: tr("Print interpreter version", "इंटरप्रेटर का संस्करण देखें"),
    effect: "read-only",
    context: "extracted",
  },
  diagnose: {
    id: "diagnose",
    args: ["diagnose", "--json"],
    title: tr("Read machine-readable compiler capabilities", "कंपाइलर क्षमताएँ JSON में देखें"),
    effect: "read-only",
    context: "extracted",
  },
  "guide-exec": {
    id: "guide-exec",
    args: ["guide", "exec"],
    title: tr("Read execution command guidance", "प्रोग्राम चलाने की कमांड के निर्देश पढ़ें"),
    effect: "read-only",
    context: "extracted",
  },
  "guide-test": {
    id: "guide-test",
    args: ["guide", "test"],
    title: tr("Read the installed test-command contract", "इंस्टॉल टेस्ट कमांड के नियम पढ़ें"),
    effect: "read-only",
    context: "project",
  },
  "verify-file": {
    id: "verify-file",
    args: ["verify", "hello.srp"],
    title: tr("Statically verify a saved hello.srp", "सहेजी गई hello.srp की स्थिर जाँच करें"),
    effect: "read-only",
    context: "file",
  },
  "exec-file": {
    id: "exec-file",
    args: ["exec", "hello.srp"],
    title: tr("Interpret hello.srp", "hello.srp को इंटरप्रेटर से चलाएँ"),
    effect: "runs-code",
    context: "file",
  },
  "project-info": {
    id: "project-info",
    args: ["project", "info", "--json", "."],
    title: tr("Identify the current project and its saved entrypoint", "मौजूदा प्रोजेक्ट और उसकी सहेजी एंट्री पहचानें"),
    effect: "read-only",
    context: "project",
  },
  "project-verify": {
    id: "project-verify",
    args: ["verify", "."],
    title: tr("Statically verify the selected project", "चुने प्रोजेक्ट की स्थिर जाँच करें"),
    effect: "read-only",
    context: "project",
  },
  "list-tests": {
    id: "list-tests",
    args: ["test", "--list", "--json", "."],
    title: tr("List saved project tests without executing them", "टेस्ट चलाए बिना सहेजी टेस्ट सूची देखें"),
    effect: "read-only",
    context: "project",
  },
  "list-filter": {
    id: "list-filter",
    args: ["test", "--list", "--json", "--filter", "addition.srp", "."],
    title: tr("Preview an example literal filename filter", "उदाहरण के नाम-आधारित फ़िल्टर का पूर्वावलोकन"),
    effect: "read-only",
    context: "project",
  },
  "run-tests": {
    id: "run-tests",
    args: ["test", "--require-tests", "--json=v2", "."],
    title: tr("Execute trusted project tests and inspect the JSON report", "विश्वसनीय प्रोजेक्ट टेस्ट चलाएँ और JSON रिपोर्ट देखें"),
    effect: "runs-code",
    context: "project",
  },
} as const satisfies Record<string, GuideCommand>;

export type GuideCommandId = keyof typeof guideCommands;

export const guideGroups: Record<GuideGroup, LocalText> = {
  setup: tr("Interpreter setup", "इंटरप्रेटर सेटअप"),
  project: tr("Project and source", "प्रोजेक्ट और स्रोत"),
  tests: tr("Testing", "टेस्ट"),
  output: tr("Running and output", "प्रोग्राम और आउटपुट"),
};

export interface GuideCard {
  readonly id: string;
  readonly group: GuideGroup;
  readonly title: LocalText;
  readonly observation: LocalText;
  readonly checks: readonly LocalText[];
  readonly next: LocalText;
  readonly avoid: LocalText;
  readonly commands: readonly GuideCommandId[];
  readonly guide: { readonly href: string; readonly text: LocalText };
}

export const guideCards = [
  {
    id: "not-found",
    group: "setup",
    title: tr("Scarp is not found in the terminal", "टर्मिनल में Scarp नहीं मिलता"),
    observation: tr(
      "Your shell does not resolve the scarp command, or starts a different executable.",
      "शेल scarp कमांड नहीं पहचानता, या दूसरा एक्ज़ीक्यूटेबल चलाता है।",
    ),
    checks: [
      tr("Confirm you extracted the verified archive intended for your architecture. Keep the bundled files together.",
        "अपने आर्किटेक्चर का सत्यापित आर्काइव निकालने की पुष्टि करें और उसकी साथ वाली फ़ाइलें साथ रखें।"),
      tr("From the extracted directory, select the beside-me launcher below. This tests the file you extracted, not whatever happens to be on PATH.",
        "निकाले फ़ोल्डर में नीचे वाला स्थानीय लॉन्चर चुनें। इससे निकली फ़ाइल जाँची जाती है, PATH वाली कोई दूसरी फ़ाइल नहीं।"),
      tr("A successful version read proves the interpreter can start. It does not install anything or change PATH.",
        "संस्करण दिखना बताता है कि इंटरप्रेटर शुरू हो सकता है। इससे कुछ इंस्टॉल नहीं होता या PATH नहीं बदलता।"),
    ],
    next: tr("Use the downloads page if the file is missing or for the wrong architecture.",
      "फ़ाइल न हो या आर्किटेक्चर गलत हो तो डाउनलोड पेज देखें।"),
    avoid: tr("Do not bypass an operating-system warning or download an unverified executable.",
      "ऑपरेटिंग सिस्टम की चेतावनी न टालें और असत्यापित एक्ज़ीक्यूटेबल डाउनलोड न करें।"),
    commands: ["version"],
    guide: { href: "/downloads/#verify-download", text: tr("Check the documented download procedure", "डाउनलोड की जाँच की प्रक्रिया") },
  },
  {
    id: "wrong-version",
    group: "setup",
    title: tr("My version or a CLI flag differs from the guide", "मेरा संस्करण या CLI फ़्लैग गाइड से अलग है"),
    observation: tr("A copied command uses a prerelease-specific flag that your running binary may not support.",
      "कॉपी किया कमांड ऐसा प्री-रिलीज़ फ़्लैग इस्तेमाल करता है जो आपके बाइनरी में शायद न हो।"),
    checks: [
      tr("Compare the version from the very binary you will use to the version named in the guide.",
        "जिस बाइनरी का उपयोग करेंगे उसी का संस्करण गाइड में लिखे संस्करण से मिलाएँ।"),
      tr("Inspect its actual command guide. Successful use of one feature does not prove that every newer option is present.",
        "उसका अपना कमांड गाइड देखें। एक सुविधा चलने से हर नया विकल्प उपलब्ध नहीं हो जाता।"),
      tr("The site’s historical example baseline, reviewed download snapshot, and this troubleshooting receipt are intentionally separate.",
        "साइट का पुराना उदाहरण बेसलाइन, समीक्षा किया डाउनलोड स्नैपशॉट और इस गाइड का सत्यापन अलग-अलग हैं।"),
    ],
    next: tr("Choose the compatible command family or use a verified release matching the guide.",
      "मेल खाते कमांड परिवार या गाइड के सत्यापित रिलीज़ को चुनें।"),
    avoid: tr("Do not combine guessed flags across different alphas or assume a current-looking page is a live release feed.",
      "अलग अल्फ़ा के अनुमानित फ़्लैग न मिलाएँ और वर्तमान दिखने वाले पेज को लाइव रिलीज़ फ़ीड न मानें।"),
    commands: ["version", "diagnose", "guide-exec"],
    guide: { href: "/compatibility/", text: tr("Compare reviewed compiler versions", "समीक्षा किए कंपाइलर संस्करण मिलाएँ") },
  },
  {
    id: "manifest",
    group: "project",
    title: tr("The project manifest or entrypoint is not found", "प्रोजेक्ट मैनिफेस्ट या एंट्री नहीं मिलती"),
    observation: tr("The programmer is in a sibling folder, the filename is wrong for this workflow, or the configured entry file is missing.",
      "टर्मिनल पास के दूसरे फ़ोल्डर में है, मैनिफेस्ट का नाम गलत है या तय एंट्री फ़ाइल नहीं है।"),
    checks: [
      tr("Use the exact project directory as the current directory. For this modern workflow, look for the lowercase scarp.project file.",
        "ठीक प्रोजेक्ट फ़ोल्डर को वर्तमान फ़ोल्डर बनाएँ। इस आधुनिक प्रक्रिया में छोटे अक्षरों वाला scarp.project देखें।"),
      tr("Inspect the reported manifest and entry independently. A visible manifest is not proof that its referenced file exists.",
        "रिपोर्ट के मैनिफेस्ट और एंट्री को अलग देखें। मैनिफेस्ट मौजूद होने का मतलब संदर्भित फ़ाइल मौजूद होना नहीं है।"),
      tr("If static verification reports an import failure, keep its first source line and the local importing path in your private notes.",
        "अगर स्थिर जाँच इम्पोर्ट त्रुटि दे तो उसकी पहली स्रोत लाइन और इम्पोर्ट वाला स्थानीय पथ अपने निजी नोट में रखें।"),
    ],
    next: tr("Read the project walkthrough before attempting to change a legacy manifest.",
      "पुराना मैनिफेस्ट बदलने से पहले प्रोजेक्ट walkthrough पढ़ें।"),
    avoid: tr("Do not initialize over your existing project or move source files just to make an error go away.",
      "मौजूदा प्रोजेक्ट पर दोबारा init न करें और केवल त्रुटि हटाने के लिए स्रोत फ़ाइलें न खिसकाएँ।"),
    commands: ["project-info", "project-verify"],
    guide: { href: "/learn/", text: tr("Read the declarative project walkthrough", "डिक्लेरेटिव प्रोजेक्ट गाइड पढ़ें") },
  },
  {
    id: "static-vs-runtime",
    group: "project",
    title: tr("Verify passes but running the program fails", "Verify सफल है लेकिन प्रोग्राम नहीं चलता"),
    observation: tr("A successful static check is being mistaken for successful execution.",
      "सफल स्थिर जाँच को सफल निष्पादन समझ लिया गया है।"),
    checks: [
      tr("First verify the saved single-file example exactly where you intend to run it.",
        "जिस फ़ोल्डर में चलाना है, उसी में सहेजे एक-फ़ाइल उदाहरण की जाँच करें।"),
      tr("Only run code you trust. List the expected inputs and the exact output before starting it.",
        "सिर्फ़ विश्वसनीय कोड चलाएँ। शुरू करने से पहले अपेक्षित इनपुट और ठीक आउटपुट लिख लें।"),
      tr("Report static errors separately from interpreter exceptions or runtime resource limits.",
        "स्थिर जाँच की त्रुटियाँ इंटरप्रेटर की रनटाइम त्रुटियों या संसाधन सीमाओं से अलग लिखें।"),
    ],
    next: tr("Reproduce with the smallest saved program whose runtime behavior still differs.",
      "सबसे छोटा सहेजा प्रोग्राम खोजें जिसमें वही रनटाइम अंतर बना रहे।"),
    avoid: tr("Do not claim the language or native backend was tested just because the interpreter ran this sample.",
      "इंटरप्रेटर में उदाहरण चलने से पूरी भाषा या नेटिव बैकएंड की जाँच का दावा न करें।"),
    commands: ["verify-file", "exec-file"],
    guide: { href: "/learn/#02--write-your-first-program", text: tr("Compare with the first verified sample", "पहले सत्यापित उदाहरण से तुलना") },
  },
  {
    id: "no-tests",
    group: "tests",
    title: tr("The project reports zero tests", "प्रोजेक्ट शून्य टेस्ट दिखाता है"),
    observation: tr("The project root may be correct while its immediate tests directory is absent or empty.",
      "प्रोजेक्ट फ़ोल्डर सही हो सकता है लेकिन सीधा tests फ़ोल्डर न हो या खाली हो।"),
    checks: [
      tr("Confirm the manifest belongs to the intended project. List the tests before calling any run command.",
        "पुष्टि करें कि मैनिफेस्ट सही प्रोजेक्ट का है। किसी रन कमांड से पहले टेस्ट सूची देखें।"),
      tr("Look for immediate tests/*.srp files. A nested folder below tests is not the same as an immediate test file.",
        "सीधे tests/*.srp फ़ाइलें देखें। tests के अंदर और नीचे का फ़ोल्डर सीधी टेस्ट फ़ाइल नहीं है।"),
      tr("A zero-test discovery may exit successfully. A guarded run is deliberately different: it rejects an empty test selection.",
        "शून्य टेस्ट की सूची सफल होकर लौट सकती है। गार्डेड रन अलग है: वह खाली चयन अस्वीकार करता है।"),
    ],
    next: tr("Fix the discovered inventory before treating a run as evidence.",
      "रन को प्रमाण मानने से पहले खोजी गई टेस्ट सूची सही करें।"),
    avoid: tr("Do not say tests passed when the discovered count is zero.",
      "खोजी गई गिनती शून्य हो तो टेस्ट पास होने का दावा न करें।"),
    commands: ["project-info", "list-tests"],
    guide: { href: "/news/alpha8-project-tests/", text: tr("Read the project test model", "प्रोजेक्ट टेस्ट नियम पढ़ें") },
  },
  {
    id: "test-filter",
    group: "tests",
    title: tr("A test filter matches the wrong files", "टेस्ट फ़िल्टर गलत फ़ाइलें चुनता है"),
    observation: tr("The interpreter’s filter matches a case-sensitive literal filename substring, not a regular expression or glob.",
      "इंटरप्रेटर का फ़िल्टर नाम में ठीक अक्षर-मेल देखता है; यह regex या glob नहीं है।"),
    checks: [
      tr("List all tests first. Copy the filename from the test inventory rather than typing a folder path into the filter.",
        "पहले सभी टेस्ट देखें। फ़िल्टर में फ़ोल्डर पथ लिखने के बजाय सूची से फ़ाइल नाम लें।"),
      tr("List with the proposed filter separately. For example, addition.srp can also be a substring of long-addition.srp.",
        "प्रस्तावित फ़िल्टर से अलग सूची देखें। उदाहरण में addition.srp, long-addition.srp में भी आता है।"),
      tr("If the desired test cannot be isolated, choose the complete set deliberately or use distinguishable names.",
        "यदि चाहा हुआ टेस्ट अकेला नहीं चुना जा सकता तो जानबूझकर पूरा सेट चुनें या अलग पहचान वाले नाम रखें।"),
    ],
    next: tr("Verify the exact selected paths before a trusted execution.",
      "विश्वसनीय रन से पहले चुने गए सटीक पथों की पुष्टि करें।"),
    avoid: tr("Do not run a broader matched set accidentally or treat a filter as a regex.",
      "गलती से बड़ा सेट न चलाएँ और फ़िल्टर को regex न मानें।"),
    commands: ["guide-test", "list-tests", "list-filter"],
    guide: { href: "/news/alpha8-project-tests/", text: tr("Review the test filter documentation", "टेस्ट फ़िल्टर दस्तावेज़ देखें") },
  },
  {
    id: "unexpected-output",
    group: "output",
    title: tr("Expected and actual output look the same", "अपेक्षित और वास्तविक आउटपुट एक जैसे दिखते हैं"),
    observation: tr("The visible glyphs match but the exact UTF-8 output does not.",
      "दिखने वाले अक्षर मिलते हैं लेकिन सटीक UTF-8 आउटपुट नहीं मिलता।"),
    checks: [
      tr("Distinguish expected stdout from stderr and the input fixture from either output stream.",
        "अपेक्षित stdout और stderr को अलग रखें, और इनपुट फ़िक्स्चर को दोनों आउटपुट स्ट्रीम से अलग रखें।"),
      tr("Compare final newline, CRLF versus LF, tabs, trailing spaces, and any UTF-8 byte-order marker before editing the program.",
        "प्रोग्राम बदलने से पहले अंतिम न्यूलाइन, CRLF और LF, टैब, अंत के स्पेस और UTF-8 BOM मिलाएँ।"),
      tr("An absent expectation is different from a saved empty expectation that demands zero bytes.",
        "अपेक्षित फ़ाइल न होना अलग है। सहेजी खाली अपेक्षा का मतलब ठीक शून्य बाइट होना है।"),
    ],
    next: tr("Keep the exact fixture and only change which stream is asserted if that is what you intend.",
      "ठीक फ़िक्स्चर बचाएँ और केवल तभी स्ट्रीम बदलें जब यही आपका उद्देश्य हो।"),
    avoid: tr("Do not strip or normalize output silently to hide a disagreement.",
      "अंतर छिपाने के लिए चुपचाप आउटपुट काटें या सामान्य न करें।"),
    commands: ["guide-test", "list-tests"],
    guide: { href: "/news/alpha10-interactive-arrays/", text: tr("Review input and expected-output fixtures", "इनपुट और अपेक्षित आउटपुट फ़िक्स्चर देखें") },
  },
  {
    id: "failure-report",
    group: "tests",
    title: tr("The test report shows a failure I cannot locate", "टेस्ट रिपोर्ट में विफलता का स्थान नहीं मिलता"),
    observation: tr("A test failed with an ambiguous plain message, or a runner reports nonzero status without a test row.",
      "टेस्ट अस्पष्ट संदेश के साथ विफल है, या रनर बिना टेस्ट पंक्ति के गैर-शून्य स्थिति बताता है।"),
    checks: [
      tr("Start with a read-only listing and confirm the target paths belong to this project.",
        "सिर्फ़ सूची से शुरू करें और सत्यापित करें कि चुने पथ इसी प्रोजेक्ट में हैं।"),
      tr("When you explicitly run trusted tests, distinguish compilation diagnostics from runtime and fixture failures. Keep the test path and diagnostic code together.",
        "विश्वसनीय टेस्ट स्पष्ट रूप से चलाने पर कंपाइल त्रुटि को रनटाइम और फ़िक्स्चर विफलता से अलग रखें। पथ और कोड साथ रखें।"),
      tr("If the tool cannot produce a complete recognized report, do not infer passed or failed cases from the process code alone.",
        "यदि टूल पूरी पहचानने योग्य रिपोर्ट नहीं देता तो केवल एग्ज़िट कोड से व्यक्तिगत टेस्ट का नतीजा न मानें।"),
    ],
    next: tr("Use the support template with redacted fixture names, the tested compiler version, and the smallest reproducible case.",
      "सपोर्ट टेम्पलेट में निजी जानकारी हटाकर फ़िक्स्चर नाम, जाँचा कंपाइलर संस्करण और सबसे छोटा पुनरुत्पाद्य केस दें।"),
    avoid: tr("Never paste secrets, private paths, or the full project into a public issue.",
      "गोपनीय जानकारियाँ, निजी पथ या पूरा प्रोजेक्ट सार्वजनिक इश्यू में न डालें।"),
    commands: ["list-tests", "run-tests"],
    guide: { href: "/support/#report", text: tr("Open the local support report template", "स्थानीय सपोर्ट रिपोर्ट टेम्पलेट खोलें") },
  },
  {
    id: "input-prompt",
    group: "output",
    title: tr("An input program seems stuck at a prompt", "इनपुट प्रोग्राम प्रॉम्प्ट पर रुका लगता है"),
    observation: tr("A terminal prompt, redirected input, and a test input fixture are three different execution contexts.",
      "टर्मिनल प्रॉम्प्ट, रीडायरेक्ट इनपुट और टेस्ट इनपुट फ़िक्स्चर तीन अलग संदर्भ हैं।"),
    checks: [
      tr("Read the installed execution guide before choosing its interactive or file-input flags.",
        "इंटरैक्टिव या फ़ाइल-इनपुट फ़्लैग चुनने से पहले इंस्टॉल निष्पादन गाइड पढ़ें।"),
      tr("In an actual interactive terminal, enter only the documented sample input. A background task usually has no place to answer a prompt.",
        "वास्तविक इंटरैक्टिव टर्मिनल में सिर्फ़ दर्ज उदाहरण इनपुट दें। बैकग्राउंड टास्क में जवाब देने की जगह नहीं होती।"),
      tr("When testing a project, keep a deliberate .stdin fixture beside the exact test instead of typing into the parent shell.",
        "प्रोजेक्ट टेस्ट में पैरेन्ट शेल में टाइप करने के बजाय ठीक टेस्ट के पास स्पष्ट .stdin फ़िक्स्चर रखें।"),
    ],
    next: tr("Make the input source explicit before comparing results from different runners.",
      "अलग रनरों के नतीजे मिलाने से पहले इनपुट का स्रोत स्पष्ट रखें।"),
    avoid: tr("Do not re-run untrusted code with interactive input or enter your passwords as sample text.",
      "अविश्वसनीय कोड को इंटरैक्टिव इनपुट के साथ न चलाएँ, और उदाहरण के लिए अपना पासवर्ड न दें।"),
    commands: ["guide-exec", "guide-test"],
    guide: { href: "/news/alpha17-arrays-input/", text: tr("Read about interpreter prompts", "इंटरप्रेटर प्रॉम्प्ट के बारे में पढ़ें") },
  },
  {
    id: "editor-cli",
    group: "setup",
    title: tr("The editor and the terminal disagree", "एडिटर और टर्मिनल का नतीजा अलग है"),
    observation: tr("A terminal command and the Scarp extension may resolve different executable paths or test different saved inputs.",
      "टर्मिनल कमांड और Scarp एक्सटेंशन अलग एक्ज़ीक्यूटेबल चुन सकते हैं या अलग सहेजे इनपुट जाँच सकते हैं।"),
    checks: [
      tr("Record the CLI version from the same terminal used for the reproduction. Separately check the compiler version chosen by the editor.",
        "जिस टर्मिनल में समस्या मिली उसी का CLI संस्करण लिखें। एडिटर का चुना कंपाइलर संस्करण अलग जाँचें।"),
      tr("Confirm both actions target the same project root and the same saved file. A dirty buffer can differ from what the terminal reads.",
        "पुष्टि करें कि दोनों उसी प्रोजेक्ट और सहेजी फ़ाइल को देख रहे हैं। बिना सहेजा बफ़र टर्मिनल की फ़ाइल से अलग हो सकता है।"),
      tr("Compare a read-only project verification first, before changing the editor configuration or trying any new runtime command.",
        "एडिटर सेटिंग बदलने या नया रन कमांड आज़माने से पहले सिर्फ़ स्थिर प्रोजेक्ट जाँच मिलाएँ।"),
    ],
    next: tr("Use the ecosystem page to find the extension’s documentation, and report the versions as two separate observations.",
      "एक्सटेंशन गाइड के लिए इकोसिस्टम पेज खोलें और दोनों संस्करण अलग अवलोकन की तरह दर्ज करें।"),
    avoid: tr("Do not conclude that a CLI mismatch is an editor bug until the same compiler and target were compared.",
      "जब तक समान कंपाइलर और लक्ष्य न मिलें, CLI अंतर को एडिटर बग न मानें।"),
    commands: ["version", "project-info", "project-verify"],
    guide: { href: "/ecosystem/", text: tr("Find the official editor tooling", "आधिकारिक एडिटर टूल खोजें") },
  },
  {
    id: "wrong-entry",
    group: "project",
    title: tr("Scarp ran a different entrypoint than expected", "Scarp ने अपेक्षा से अलग एंट्री चलाई"),
    observation: tr("A no-argument exec resolves context rather than acting exactly like an explicit filename.",
      "बिना आर्ग्युमेंट का exec संदर्भ देखकर फ़ाइल चुनता है। यह स्पष्ट फ़ाइल नाम के समान नहीं है।"),
    checks: [
      tr("Inspect the manifest and its entry when working inside a modern project.",
        "आधुनिक प्रोजेक्ट के अंदर पहले मैनिफेस्ट और उसकी एंट्री देखें।"),
      tr("When debugging one source file, use an explicit target under the matching directory with the correct version.",
        "एक स्रोत फ़ाइल डिबग करते समय सही संस्करण और फ़ोल्डर के साथ स्पष्ट लक्ष्य दें।"),
      tr("Read the current interpreter’s exec guide before relying on the no-argument default in a different release.",
        "दूसरे रिलीज़ में बिना आर्ग्युमेंट चलाने से पहले उस इंटरप्रेटर का exec गाइड पढ़ें।"),
    ],
    next: tr("Write down whether the command is aimed at a project or an explicit source file.",
      "दर्ज करें कि कमांड का लक्ष्य प्रोजेक्ट है या स्पष्ट स्रोत फ़ाइल।"),
    avoid: tr("Do not delete or rename a manifest merely to change automatic entrypoint discovery.",
      "स्वतः एंट्री बदलने के लिए मैनिफेस्ट हटाएँ या उसका नाम न बदलें।"),
    commands: ["guide-exec", "project-info", "verify-file"],
    guide: { href: "/migration/", text: tr("Read the unified exec migration guide", "एकीकृत exec का बदलाव गाइड पढ़ें") },
  },
  {
    id: "runtime-limit",
    group: "output",
    title: tr("The interpreter reports a resource limit", "इंटरप्रेटर संसाधन सीमा बताता है"),
    observation: tr("A failing run may reach its declared bound even when static verification and smaller examples succeed.",
      "स्थिर जाँच और छोटे उदाहरण सफल हों, तब भी बड़ा रन तय सीमा तक पहुँच सकता है।"),
    checks: [
      tr("Keep the primary diagnostic code and compare the smallest input that produces it with a smaller input that does not.",
        "पहला डायग्नोस्टिक कोड रखें और विफल सबसे छोटे इनपुट को उससे भी छोटे सफल इनपुट से मिलाएँ।"),
      tr("Use the installed command guide to identify the budget names actually supported by your release.",
        "अपने रिलीज़ में मान्य बजट नाम देखने के लिए इंस्टॉल कमांड गाइड पढ़ें।"),
      tr("Record the intentionally chosen bounds when sharing a reproduction. Allowing a larger budget is not proof that the workload is correct.",
        "पुनरुत्पादन साझा करते समय चुनी सीमाएँ दर्ज करें। बड़ी सीमा देने से कार्य सही साबित नहीं होता।"),
    ],
    next: tr("Reduce the workload first, then explain why a different bound is needed if appropriate.",
      "पहले कार्य छोटा करें। ज़रूरत हो तो समझाएँ कि अलग सीमा क्यों चाहिए।"),
    avoid: tr("Do not disable guards or repeatedly retry a growing workload just because the smaller sample worked.",
      "छोटा उदाहरण चलने पर गार्ड बंद न करें और बढ़ता कार्य बार-बार न चलाएँ।"),
    commands: ["version", "guide-exec", "verify-file"],
    guide: { href: "/support/", text: tr("Review the support guidance", "सपोर्ट मार्गदर्शन देखें") },
  },
] as const satisfies readonly GuideCard[];

export type GuideCardId = (typeof guideCards)[number]["id"];
