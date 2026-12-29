"use client";

import { useAppStore } from "@/stores/appStore";

const defaultLocale = "en";
const fallbackLocale = "en";

export const locales = {
  en: {
    siteTitle: "SANATAN AI",
    termsTitle: "By Using Sanatan AI",
    termsIntro: "You agree to the following terms and conditions:",
    termsList: [
      "This AI is for informational and educational purposes related to Sanatan Dharma and general-purpose assistance.",
      "Responses may not always be fully accurate. For matters of religious practice or interpretation, please consult a qualified spiritual teacher.",
      "Sanatan AI does not provide medical, legal, financial, or psychological advice. Please consult a qualified professional for such matters.",
      "You must be at least 8 years old to use Sanatan AI. We recommend that younger users use the service together with a parent or guardian.",
      "Do not use this service for any illegal, harmful, or malicious activities.",
      <>
        <b>Sanatan AI</b> is operated by Shivam Sharma. Questions or requests
        can be sent to{" "}
        <a href="mailto:great.sanatan.ai@gmail.com" className="underline">
          great.sanatan.ai@gmail.com
        </a>
      </>,
      <>
        <b>Sanatan AI&apos;s Responses</b> are powered by Gemini{" "}
      </>,
      <>
        Animated Icons are from{" "}
        <a href="https://lordicon.com" className="underline">
          LordIcon
        </a>
      </>,
      <>
        Sanatan AI is hosted on Vercel. Your data may be processed by our
        service providers (including Google, Vercel, and MongoDB) as described
        in our{" "}
        <a href="/privacy" className="underline">
          Privacy Policy
        </a>
      </>,
      "Your conversations may be used, including in anonymized form, to improve Sanatan AI.",
      "Sanatan AI is currently free to use. We may introduce paid features in the future, with advance notice.",
      "We reserve the right to change these terms at any time.",
    ],
    privacyTitle: (
      <>
        Your{" "}
        <span className="font-display animated-gradient-text">Privacy</span>
      </>
    ),
    privacyIntro:
      "This page explains what we collect, how we use it, and the choices you have:",
    privacySectionCollect: "What We Collect",
    privacyCollect: [
      "Account info: your name, email address, profile picture, and language preference.",
      "Conversation data: the messages, attachments, and AI-saved memories in your chats.",
      "Sign-in data: a Google sign-in token, or a one-time passcode emailed to you — verification codes are deleted automatically within minutes.",
      "Basic technical data, such as the secure cookie that keeps you signed in.",
      "A record of each signed-in session, including your browser and device details. It expires after a period of inactivity.",
      "Your IP address and browser details, in server logs and to limit abuse.",
      "Usage data through Google Analytics, such as pages visited, device and browser type, and approximate location. Google Analytics uses cookies.",
      "Your custom instruction for the AI, if you write one. It is kept in your browser and sent with your messages, and we do not save it on our servers.",
      "Voice input is turned into text by your browser's speech recognition, which may send audio to the browser's provider. We receive only the text you send.",
    ],
    privacySectionUse: "How We Use It",
    privacyUse: [
      "To open chats and memories quickly, a copy of them is kept in this browser's storage (IndexedDB). Signing out removes it.",
      "To run your account, save your chat history, and remember your preferences and AI memories.",
      "Your theme, custom instruction and terms acceptance are kept in this browser's local storage, and stay there after you sign out.",
      "To understand how Sanatan AI is used, through Google Analytics.",
      <>
        To generate responses using <b>Google Gemini</b>, and to search the web
        using <b>Tavily</b> when the assistant decides it&apos;s needed.
      </>,
      <>
        To send sign-in emails through <b>Resend</b>.
      </>,
      "To keep Sanatan AI secure and prevent abuse.",
      "Your conversations may be used, including in anonymized form, to improve Sanatan AI.",
    ],
    privacySectionShare: "Who We Share It With",
    privacyShare: [
      "We share data only with the service providers that run Sanatan AI — Google, Tavily, Resend, MongoDB, and Vercel — solely to operate the features above.",
      "Your messages, attachments, name, saved memories and custom instruction are sent to Google Gemini to write replies. Web searches and page addresses are sent to Tavily.",
      "We do not sell your personal data.",
    ],
    privacySectionChoices: "Your Choices",
    privacyChoices: [
      "Delete individual chats or messages at any time. Your chats and memories are kept until you delete them or ask us to delete your data.",
      "View or remove your saved AI memories from settings.",
      "Export or import chats, and change or clear your custom instruction, from settings.",
      "Log out of this device, or of all devices, from settings.",
      "Delete your account and its data from settings.",
      <>
        Request access to or deletion of your data by contacting{" "}
        <a href="mailto:great.sanatan.ai@gmail.com" className="underline">
          great.sanatan.ai@gmail.com
        </a>
      </>,
      "Revoke Sanatan AI's access to your Google account anytime from your Google Account settings.",
    ],
    privacySectionChildren: "Children's Privacy",
    privacyChildren:
      "Sanatan AI is intended for use with a parent or guardian's involvement for users under 8. Contact us if you believe a child has shared personal data without appropriate consent.",
    privacySectionContact: "Changes & Contact",
    privacyContact: (
      <>
        <b>Sanatan AI</b> is operated by Shivam Sharma. We may update this
        policy from time to time; contact{" "}
        <a href="mailto:great.sanatan.ai@gmail.com" className="underline">
          great.sanatan.ai@gmail.com
        </a>{" "}
        with any questions.
      </>
    ),
    agreeProceed: "Agree & Proceed",
    welcomeSeeker: "Welcome Seeker",
    loginJourney: "Login to begin your journey.",
    enterNameLabel: "Enter your Name:",
    startAi: "Start AI",
    newChat: "New Chat",
    newChatTooltip: "Start a new conversation",
    aiTools: "AI Tools",
    enhancePrompt: "Enhance Prompt",
    enhancingPrompt: "Enhancing Prompt",
    uploadFile: "Upload File",
    deepThink: "Deep Think",
    search: "Search in Chat",
    noMatches: "No matches",
    previousMatch: "Previous match",
    nextMatch: "Next match",
    closeSearch: "Close search",
    voice: "Speak",
    send: "Send",
    profileTooltip: "Customize your Sanatan AI experience",
    searchGeetaTooltip: "Search and explore Bhagavad Gita verses",
    calendarTooltip: "Explore Hindu Calendar",
    sendMessageOption: "Send message",
    goToNextLine: "Insert newline",
    manageAIMemory: "Manage AI memory",
    sorrySomethingWrong: "Sorry, Something went wrong",
    errorInvalidEmail: "Error: Invalid email",
    errorInvalidOtp: "Error: Invalid OTP",
    pleaseSelectChat: "Select a chat, or tap 'New Chat' in the top-right.",
    pleaseWriteMessage: "Please write a message...",
    fileLimitExceeded: "File limit exceeded",
    unsupportedFileType: "This file type is not supported",
    fileAlreadyAdded: "This file is already attached",
    messageCopied: "Message copied",
    termsAgree: (
      <>
        By using this service, you agree to the{" "}
        <a href="/terms" className="underline">
          terms & conditions
        </a>{" "}
        and{" "}
        <a href="/privacy" className="underline">
          privacy policy
        </a>
      </>
    ),
    pleaseEnterTextToEnhance: "Please enter text to enhance.",
    failedToEnhancePrompt: "Unable to enhance prompt.",
    memoryAdded: "Memory added",
    noMemoriesStored: "No memories stored.",
    deletedMemory: "Memory successfully deleted",
    errorMemory: "Error deleting memory",
    add: "Add",
    remove: "Remove",
    nameLabel: "Name:",
    themeLabel: "Theme",
    emailLabel: "Email: ",
    themeAuto: "Auto",
    submit: "Submit",
    themeLight: "Light",
    sendOTP: "Send OTP",
    resendOTP: "Send OTP again",
    requestOtpIn: "Request new OTP in: ",
    themeDark: "Dark",
    languageLabel: "Language",
    deleteLabel: "Delete Chat",
    settingsTitle: "Settings",
    historyToday: "Today",
    historyYesterday: "Yesterday",
    historyLast7Days: "Previous 7 Days",
    historyOlder: "Older",
    greetingHello: "Hello",
    chatUpdating: "Updating this chat…",
    chatUpdateFailed: "Could not update this chat.",
    retry: "Retry",
    guestName: "Guest",
    samplePrompts: [
      "What should I do when bored?",
      "Write me an essay..",
      "What is Programming?",
      "Tell me about Lord Rama..",
      "Suggest a book to read..",
      "What is the meaning of life?",
      "How to manage stress?",
      "Explain quantum physics",
      "Give me some healthy recipes",
    ],
    googleLogin: "Sign in with Google",
    persona: "Custom instruction for AI",
    account: "Account",
    logout: "Logout",
    logoutAll: "Logout from all devices",
    logoutAllFailed: "Could not log out from all devices",
    areYouSure: "Are you sure?",
    cancel: "Cancel",
    confirmLabel: "Confirm",
    delete: "Delete",
    deleteChatTitle: "Delete chat?",
    deleteChatMessage: "“{title}” and all its messages will be permanently deleted.",
    deleteMessageTitle: "Delete message?",
    deleteMessageMessage: "This message will be permanently removed from the chat.",
    deleteMemoryTitle: "Delete memory?",
    deleteMemoryMessage: "The AI will forget this: “{memory}”",
    logoutTitle: "Log out?",
    logoutMessage: "You will need to sign in again on this device.",
    logoutAllTitle: "Log out everywhere?",
    logoutAllMessage: "You will be signed out on every device, including this one.",
    logoutAllConfirm: "Log out all",
    stopReply: "Stop reply",
    renameChat: "Rename chat",
    renameChatFailed: "Could not rename the chat",
    newChatFailed: "Could not start a new chat",
    deleteChatFailed: "Could not delete the chat",
    deleteMessageFailed: "Could not delete the message",
    saveSettingFailed: "Could not save your change",
    shareShloka: "Share shloka as image",
    shareShlokaFailed: "Could not share the image",
    deleteAccount: "Delete account",
    deleteAccountTitle: "Delete your account?",
    deleteAccountMessage: "Your account, chats and memories are permanently deleted. This cannot be undone.",
    deleteAccountFailed: "Could not delete your account",
    verifyTitle: "Verify it's you",
    verifyMessage: "Enter the 6-digit code sent to {email}.",
    verifyCodeLabel: "Verification code",
    verifyResend: "Send the code again",
    verifySendFailed: "Could not send the code. Try again.",
    verifyInvalid: "That code is not correct.",
    verifyExpired: "That code has expired. Send a new one.",
    verifyLocked: "Too many attempts. Please try again later.",
    verifyChoose: "Confirm with Google, or with a code sent to {email}.",
    verifyEmailCode: "Email me a code",
    verifyGoogleFailed: "Google could not verify you. Try again.",
    verifyGoogleMismatch: "Choose the Google account for {email}.",
    deletePageTitle: "Delete your account",
    deletePageIntro: "How to remove your Sanatan AI account and its data.",
    deletePageSteps: "How to delete",
    deletePageStepList: [
      "Sign in to Sanatan AI on the website or in the Android app.",
      "Open Settings and choose Delete account, confirm, then verify with Google or a code emailed to you.",
      <>
        If you cannot sign in, email{" "}
        <a href="mailto:great.sanatan.ai@gmail.com" className="underline">
          great.sanatan.ai@gmail.com
        </a>{" "}
        from your account&apos;s email address and ask for deletion.
      </>,
    ],
    deletePageData: "What is deleted",
    deletePageDataList: [
      "Your name, email address, profile picture and language preference.",
      "All your chats, with their messages and attachments, and your AI memories.",
      "Your signed-in sessions on every device.",
      "Server logs and Google Analytics usage data are not part of your account and are not removed by this.",
      "Deletion is permanent. Export any chat you want to keep first.",
    ],
    deletePageAction: "Sign in to delete",
    chatActions: "Chat Actions",
    import: "Import / Export",
    importChat: "Import a Chat",
    exportChat: "Export current Chat",
    chatExported: "Chat exported",
    nothingToExport: "This chat has no messages to export",
    exportFailed: "Could not export the chat",
    chatImported: "Chat imported",
    invalidChatFile: "This is not a Sanatan AI chat file",
    chatFileTooLarge: "This chat file is too large",
    importFailed: "Could not import the chat",
    loginError: "Login Error..",
    errorReading: "Error reading file",
    successfullyRemoved: "Successfully removed file..",
    changedSetting: "{setting} successfully changed..",
    reloadPage: "Try Reloading Page",
  },
  hi: {
    siteTitle: "सनातन एआई",
    termsTitle: "सनातन ऐआई का उपयोग करके",
    termsIntro: "आप निम्नलिखित नियमों और शर्तों से सहमत होते हैं:",
    termsList: [
      "यह एआई सनातन धर्म से संबंधित जानकारी, शिक्षा और सामान्य सहायता के लिए है।",
      "उत्तर हमेशा पूरी तरह सटीक नहीं हो सकते। धार्मिक अभ्यास या व्याख्या से जुड़े विषयों के लिए कृपया किसी योग्य आध्यात्मिक शिक्षक से सलाह लें।",
      "सनातन एआई चिकित्सा, कानूनी, वित्तीय या मानसिक स्वास्थ्य संबंधी सलाह नहीं देता। ऐसे विषयों के लिए कृपया किसी योग्य विशेषज्ञ से संपर्क करें।",
      "सनातन एआई का उपयोग करने के लिए आपकी उम्र कम से कम 8 वर्ष होनी चाहिए। कम उम्र के उपयोगकर्ताओं को माता-पिता या अभिभावक के साथ सेवा का उपयोग करने की सलाह दी जाती है।",
      "कृपया किसी भी अवैध, हानिकारक या दुष्ट गतिविधि के लिए इस सेवा का उपयोग न करें।",
      <>
        <b>सनातन एआई</b> का संचालन शिवम शर्मा द्वारा किया जाता है। किसी भी
        प्रश्न या अनुरोध के लिए{" "}
        <a href="mailto:great.sanatan.ai@gmail.com" className="underline">
          great.sanatan.ai@gmail.com
        </a>{" "}
        पर संपर्क करें।
      </>,
      <>
        <b>Sanatan AI के उत्तर</b> Gemini द्वारा समर्थित हैं
      </>,
      <>
        एनिमेटेड आइकन{" "}
        <a href="https://lordicon.com" className="underline">
          LordIcon
        </a>{" "}
        से हैं
      </>,
      <>
        सनातन एआई Vercel पर होस्ट किया गया है। आपका डेटा हमारी सेवा प्रदाताओं
        (जैसे Google, Vercel और MongoDB) द्वारा हमारी{" "}
        <a href="/privacy" className="underline">
          गोपनीयता नीति
        </a>{" "}
        के अनुसार संसाधित किया जा सकता है।
      </>,
      "आपकी बातचीत को गुमनाम रूप में सनातन एआई को बेहतर बनाने के लिए उपयोग किया जा सकता है।",

      "सनातन एआई फिलहाल उपयोग करने के लिए निःशुल्क है। भविष्य में हम सशुल्क सुविधाएं शुरू कर सकते हैं, जिसकी पूर्व सूचना दी जाएगी।",
      "हम किसी भी समय इन शर्तों को बदलने का अधिकार सुरक्षित रखते हैं।",
    ],
    privacyTitle: (
      <>
        आपकी <span className="animated-gradient-text">गोपनीयता</span>
      </>
    ),
    privacyIntro:
      "यह पेज बताता है कि हम क्या जानकारी एकत्र करते हैं, उसका उपयोग कैसे करते हैं, और आपके पास कौन से विकल्प हैं:",
    privacySectionCollect: "हम क्या एकत्र करते हैं",
    privacyCollect: [
      "खाता जानकारी: आपका नाम, ईमेल पता, प्रोफ़ाइल फ़ोटो, और भाषा प्राथमिकता।",
      "बातचीत का डेटा: आपकी चैट में मौजूद संदेश, अटैचमेंट, और एआई द्वारा सहेजी गई मेमोरी।",
      "साइन-इन डेटा: Google साइन-इन टोकन, या आपके ईमेल पर भेजा गया एक बार का पासकोड — सत्यापन कोड कुछ ही मिनटों में स्वतः हटा दिए जाते हैं।",
      "बुनियादी तकनीकी डेटा, जैसे वह सुरक्षित कुकी जो आपको साइन-इन रखती है।",
      "हर साइन-इन सत्र का रिकॉर्ड, जिसमें आपके ब्राउज़र और डिवाइस का विवरण शामिल है। कुछ समय तक उपयोग न होने पर यह समाप्त हो जाता है।",
      "सर्वर लॉग में और दुरुपयोग रोकने के लिए आपका IP पता और ब्राउज़र का विवरण।",
      "Google Analytics के माध्यम से उपयोग का डेटा, जैसे देखे गए पेज, डिवाइस और ब्राउज़र का प्रकार, और अनुमानित स्थान। Google Analytics कुकी का उपयोग करता है।",
      "एआई के लिए आपका खास निर्देश, यदि आप लिखते हैं। यह आपके ब्राउज़र में रखा जाता है और आपके संदेशों के साथ भेजा जाता है, हम इसे अपने सर्वर पर सहेजते नहीं हैं।",
      "वॉइस इनपुट को आपके ब्राउज़र की स्पीच रिकग्निशन सेवा टेक्स्ट में बदलती है, जो ऑडियो ब्राउज़र के प्रदाता को भेज सकती है। हमें केवल आपका भेजा हुआ टेक्स्ट मिलता है।",
    ],
    privacySectionUse: "हम इसका उपयोग कैसे करते हैं",
    privacyUse: [
      "चैट और मेमोरी जल्दी खोलने के लिए उनकी एक प्रति इस ब्राउज़र के स्टोरेज (IndexedDB) में रखी जाती है। साइन-आउट करने पर वह हट जाती है।",
      "आपका खाता चलाने, चैट इतिहास सहेजने, और आपकी प्राथमिकताओं व एआई मेमोरी को याद रखने के लिए।",
      "आपकी थीम, खास निर्देश और नियमों की स्वीकृति इस ब्राउज़र के लोकल स्टोरेज में रखी जाती है, और साइन-आउट करने के बाद भी वहीं रहती है।",
      "Google Analytics के माध्यम से यह समझने के लिए कि सनातन एआई का उपयोग कैसे होता है।",
      <>
        <b>Google Gemini</b> का उपयोग करके उत्तर तैयार करने के लिए, और जब सहायक
        आवश्यक समझे तब <b>Tavily</b> से वेब खोजने के लिए।
      </>,
      <>
        <b>Resend</b> के माध्यम से साइन-इन ईमेल भेजने के लिए।
      </>,
      "सनातन एआई को सुरक्षित रखने और दुरुपयोग रोकने के लिए।",
      "आपकी बातचीत को, गुमनाम रूप में, सनातन एआई को बेहतर बनाने के लिए उपयोग किया जा सकता है।",
    ],
    privacySectionShare: "हम इसे किसके साथ साझा करते हैं",
    privacyShare: [
      "हम डेटा केवल उन सेवा प्रदाताओं के साथ साझा करते हैं जो सनातन एआई को चलाते हैं — Google, Tavily, Resend, MongoDB, और Vercel — और केवल ऊपर बताई गई सुविधाओं के लिए।",
      "उत्तर लिखने के लिए आपके संदेश, अटैचमेंट, नाम, सहेजी गई मेमोरी और खास निर्देश Google Gemini को भेजे जाते हैं। वेब खोज और पेज के पते Tavily को भेजे जाते हैं।",
      "हम आपका व्यक्तिगत डेटा नहीं बेचते।",
    ],
    privacySectionChoices: "आपके विकल्प",
    privacyChoices: [
      "किसी भी समय अलग-अलग चैट या संदेश हटाएं। आपकी चैट और मेमोरी तब तक रखी जाती हैं जब तक आप उन्हें हटा न दें या हमसे अपना डेटा हटाने को न कहें।",
      "सेटिंग्स से अपनी सहेजी गई एआई मेमोरी देखें या हटाएं।",
      "सेटिंग्स से चैट निर्यात या आयात करें, और अपना खास निर्देश बदलें या हटाएं।",
      "सेटिंग्स से इस डिवाइस या सभी डिवाइस से लॉग आउट करें।",
      "सेटिंग्स से अपना खाता और उसका डेटा हटाएँ।",
      <>
        अपने डेटा तक पहुंच या उसे हटाने का अनुरोध करने के लिए{" "}
        <a href="mailto:great.sanatan.ai@gmail.com" className="underline">
          great.sanatan.ai@gmail.com
        </a>{" "}
        पर संपर्क करें।
      </>,
      "अपने Google खाता सेटिंग्स से कभी भी सनातन एआई की पहुंच वापस लें।",
    ],
    privacySectionChildren: "बच्चों की गोपनीयता",
    privacyChildren:
      "8 वर्ष से कम उम्र के उपयोगकर्ताओं के लिए सनातन एआई का उपयोग माता-पिता या अभिभावक की भागीदारी के साथ किया जाना चाहिए। यदि आपको लगता है कि किसी बच्चे ने उचित सहमति के बिना व्यक्तिगत डेटा साझा किया है, तो कृपया हमसे संपर्क करें।",
    privacySectionContact: "बदलाव और संपर्क",
    privacyContact: (
      <>
        <b>सनातन एआई</b> का संचालन शिवम शर्मा द्वारा किया जाता है। हम समय-समय पर
        इस नीति को अपडेट कर सकते हैं; किसी भी प्रश्न के लिए{" "}
        <a href="mailto:great.sanatan.ai@gmail.com" className="underline">
          great.sanatan.ai@gmail.com
        </a>{" "}
        पर संपर्क करें।
      </>
    ),
    termsAgree: (
      <>
        इस सेवा का उपयोग करके, आप{" "}
        <a href="/terms" className="underline">
          नियमों और शर्तों
        </a>{" "}
        से सहमत होते हैं।
      </>
    ),
    agreeProceed: "सहमत हूं ",
    welcomeSeeker: "स्वागत साधक",
    loginJourney: "अपनी यात्रा शुरू करने के लिए लॉगिन करें।",
    enterNameLabel: "अपना नाम दर्ज करें:",
    startAi: "AI शुरू करें",
    newChat: "नई चैट",
    newChatTooltip: "नई बातचीत शुरू करें",
    errorInvalidEmail: "ईमेल उपयुक्त नहीं है",
    aiTools: "एआई टूल्स",
    enhancePrompt: "प्रॉम्प्ट सुधारें",
    enhancingPrompt: "प्रॉम्प्ट सुधर रहा है",
    uploadFile: "फ़ाइल अपलोड करें",
    deepThink: "गहन सोच",
    search: "चैट में खोजें",
    noMatches: "कोई मेल नहीं",
    previousMatch: "पिछला मेल",
    nextMatch: "अगला मेल",
    closeSearch: "खोज बंद करें",
    voice: "वॉइस",
    send: "भेजें",
    sendOTP: "ओटीपी भेजें",
    resendOTP: "ओटपी वापस भेजें",
    requestOtpIn: "नए ओटपी के लिए प्रतीक्षा करें: ",
    profileTooltip: "अपने Sanatan AI अनुभव को अनुकूलित करें",
    searchGeetaTooltip: "भगवद गीता के श्लोक खोजें और देखें",
    errorInvalidOtp: "ओटीपी गलत है",
    calendarTooltip: "हिन्दू कैलंडर का उपयोग करें",
    sendMessageOption: "संदेश भेजें",
    goToNextLine: "अगली पंक्ति जोड़ें",
    manageAIMemory: "एआई मेमोरी प्रबंधित करें",
    sorrySomethingWrong: "क्षमा करें, कुछ गलत हुआ",
    pleaseSelectChat:
      "कृपया चैट चुनें, या शीर्ष-दाएँ कोने में 'नई चैट' पर टैप करें।",
    pleaseWriteMessage: "कृपया एक संदेश लिखें...",
    fileLimitExceeded: "फ़ाइल सीमा पार हो गई",
    unsupportedFileType: "यह फ़ाइल समर्थित नहीं है",
    fileAlreadyAdded: "यह फ़ाइल पहले से जुड़ी हुई है",
    messageCopied: "संदेश कॉपी किया गया",
    pleaseEnterTextToEnhance: "कृपया सुधारने के लिए पाठ दर्ज करें।",
    failedToEnhancePrompt: "प्रॉम्प्ट को सुधारने में विफल",
    memoryAdded: "मेमोरी जोड़ी गई",
    noMemoriesStored: "कोई मेमोरी संग्रहीत नहीं है।",
    deletedMemory: "मेमोरी हटाई गई",
    errorMemory: "मेमोरी हटाने में बाधा आई",
    add: "जोड़ें",
    remove: "हटाएँ",
    submit: "जमा करें",
    nameLabel: "नाम:",
    themeLabel: "वातावरण",
    emailLabel: "ईमेल: ",
    themeAuto: "स्वतः",
    themeLight: "प्रकाश",
    themeDark: "अँधेरा",
    languageLabel: "भाषा",
    deleteLabel: "चैट हटाएँ",
    settingsTitle: "सेटिंग्स",
    historyToday: "आज",
    historyYesterday: "कल",
    historyLast7Days: "पिछले 7 दिन",
    historyOlder: "पुराने",
    greetingHello: "नमस्ते",
    chatUpdating: "चैट अपडेट हो रही है…",
    chatUpdateFailed: "यह चैट अपडेट नहीं हो सकी।",
    retry: "फिर कोशिश करें",
    guestName: "अतिथि",
    samplePrompts: [
      "उब जाने पर मुझे क्या करना चाहिए?",
      "मेरे लिए निबंध लिखो..",
      "प्रोग्रामिंग क्या है?",
      "भगवान राम के बारे में बताएं..",
      "पढ़ने के लिए कोई किताब सुझाव दें..",
      "जीवन का अर्थ क्या है?",
      "तनाव को कैसे प्रबंधित करें?",
      "क्वांटम भौतिकी समझाएँ",
      "मुझे कुछ स्वस्थ व्यंजन बताएं",
    ],
    googleLogin: "Google से साइन इन करें",
    persona: "एआई को खास निर्देश",
    account: "खाता",
    logout: "लॉग आउट",
    logoutAll: "सभी डिवाइस से लॉग आउट",
    logoutAllFailed: "सभी डिवाइस से लॉग आउट नहीं हो सका",
    areYouSure: "क्या आप निश्चित हैं?",
    cancel: "रद्द करें",
    confirmLabel: "पुष्टि करें",
    delete: "हटाएँ",
    deleteChatTitle: "चैट हटाएँ?",
    deleteChatMessage: "“{title}” और इसके सभी संदेश हमेशा के लिए हट जाएँगे।",
    deleteMessageTitle: "संदेश हटाएँ?",
    deleteMessageMessage: "यह संदेश चैट से हमेशा के लिए हट जाएगा।",
    deleteMemoryTitle: "मेमोरी हटाएँ?",
    deleteMemoryMessage: "एआई यह भूल जाएगा: “{memory}”",
    logoutTitle: "लॉग आउट करें?",
    logoutMessage: "इस डिवाइस पर आपको दोबारा साइन इन करना होगा।",
    logoutAllTitle: "सभी जगह से लॉग आउट करें?",
    logoutAllMessage: "इस डिवाइस सहित हर डिवाइस से आप साइन आउट हो जाएँगे।",
    logoutAllConfirm: "सभी से लॉग आउट",
    stopReply: "जवाब रोकें",
    renameChat: "चैट का नाम बदलें",
    renameChatFailed: "चैट का नाम नहीं बदला जा सका",
    newChatFailed: "नई चैट शुरू नहीं हो सकी",
    deleteChatFailed: "चैट हटाई नहीं जा सकी",
    deleteMessageFailed: "संदेश हटाया नहीं जा सका",
    saveSettingFailed: "आपका बदलाव सहेजा नहीं जा सका",
    shareShloka: "श्लोक को चित्र के रूप में साझा करें",
    shareShlokaFailed: "चित्र साझा नहीं हो सका",
    deleteAccount: "खाता हटाएँ",
    deleteAccountTitle: "अपना खाता हटाएँ?",
    deleteAccountMessage: "आपका खाता, चैट और मेमोरी हमेशा के लिए हटा दिए जाएँगे। इसे वापस नहीं लाया जा सकता।",
    deleteAccountFailed: "आपका खाता नहीं हटाया जा सका",
    verifyTitle: "पुष्टि करें कि यह आप हैं",
    verifyMessage: "{email} पर भेजा गया 6 अंकों का कोड डालें।",
    verifyCodeLabel: "पुष्टि कोड",
    verifyResend: "कोड फिर भेजें",
    verifySendFailed: "कोड नहीं भेजा जा सका। फिर कोशिश करें।",
    verifyInvalid: "यह कोड सही नहीं है।",
    verifyExpired: "यह कोड समाप्त हो चुका है। नया कोड भेजें।",
    verifyLocked: "बहुत अधिक प्रयास हुए। कृपया बाद में कोशिश करें।",
    verifyChoose: "Google से, या {email} पर भेजे गए कोड से पुष्टि करें।",
    verifyEmailCode: "मुझे कोड ईमेल करें",
    verifyGoogleFailed: "Google से पुष्टि नहीं हो सकी। फिर कोशिश करें।",
    verifyGoogleMismatch: "{email} वाला Google खाता चुनें।",
    deletePageTitle: "अपना खाता हटाएँ",
    deletePageIntro: "अपना Sanatan AI खाता और उसका डेटा कैसे हटाएँ।",
    deletePageSteps: "कैसे हटाएँ",
    deletePageStepList: [
      "वेबसाइट या Android ऐप में Sanatan AI में साइन इन करें।",
      "सेटिंग्स खोलें, खाता हटाएँ चुनें, पुष्टि करें, फिर Google या ईमेल पर आए कोड से सत्यापन करें।",
      <>
        साइन इन न कर पाने पर अपने खाते वाले ईमेल पते से{" "}
        <a href="mailto:great.sanatan.ai@gmail.com" className="underline">
          great.sanatan.ai@gmail.com
        </a>{" "}
        को खाता हटाने का अनुरोध भेजें।
      </>,
    ],
    deletePageData: "क्या हटाया जाता है",
    deletePageDataList: [
      "आपका नाम, ईमेल पता, प्रोफ़ाइल फ़ोटो और भाषा प्राथमिकता।",
      "आपकी सभी चैट, उनके संदेश और अटैचमेंट, और एआई मेमोरी।",
      "हर डिवाइस पर आपके साइन-इन सत्र।",
      "सर्वर लॉग और Google Analytics का उपयोग डेटा आपके खाते का हिस्सा नहीं हैं और इससे नहीं हटते।",
      "हटाना स्थायी है। जो चैट रखनी हो, उसे पहले निर्यात करें।",
    ],
    deletePageAction: "हटाने के लिए साइन इन करें",
    chatActions: "चैट संबंधी क्रियाएं",
    import: "आयात / निर्यात",
    importChat: "चैट आयात करें",
    exportChat: "चैट का निर्यात करें",
    chatExported: "चैट निर्यात हो गई",
    nothingToExport: "इस चैट में निर्यात करने के लिए कोई संदेश नहीं है",
    exportFailed: "चैट निर्यात नहीं हो सकी",
    chatImported: "चैट आयात हो गई",
    invalidChatFile: "यह सनातन एआई की चैट फ़ाइल नहीं है",
    chatFileTooLarge: "यह चैट फ़ाइल बहुत बड़ी है",
    importFailed: "चैट आयात नहीं हो सकी",
    loginError: "कुछ आंतरिक खरीबी हुई है",
    errorReading: "फाइल पढ़ने मे खराबी हुई",
    successfullyRemoved: "फाइल सफलता से निकली गई",
    changedSetting: "{setting} सफलतापूर्वक बदल गई..",
    reloadPage: "पुनः पेज लोड करें",
  },
};

let currentTranslations = locales[defaultLocale];

function formatTemplate(text: string, vars?: Record<string, string>) {
  if (typeof text !== "string" || !vars) return text;
  return Object.keys(vars).reduce((result, key) => {
    return result.replace(new RegExp(`{${key}}`, "g"), () => vars[key]);
  }, text);
}

export function t<K extends keyof typeof currentTranslations>(
  key: K,
  vars?: Record<string, string>,
  lang?: "en" | "hi",
): (typeof currentTranslations)[K] | string {
  if (lang) {
    const locale = locales[lang];
    const value = locale[key] ?? locales[fallbackLocale][key] ?? key;
    if (key == "samplePrompts" && Array.isArray(value)) return value;
    return formatTemplate(value as string, vars);
  }
  const value = currentTranslations[key] ?? locales[fallbackLocale][key] ?? key;
  if (key == "samplePrompts" && Array.isArray(value)) return value;
  return formatTemplate(value as string, vars);
}

export function initI18n(locale: "en" | "hi") {
  if (!locales[locale]) {
    locale = defaultLocale;
  }
  currentTranslations = locales[locale];
  if (globalThis.document?.documentElement)
    document.documentElement.lang = locale;
}

interface LanguageProps<K> {
  need: K;
  vars?: Record<string, string>;
}
export function Language(
  props: Readonly<LanguageProps<keyof typeof currentTranslations>>,
) {
  const { need: key, vars } = props;
  const lang = useAppStore((s) => s.language);
  const locale = locales[lang];
  const value = locale[key] ?? locales[fallbackLocale][key] ?? key;
  if (key == "samplePrompts" && Array.isArray(value)) return value;
  const text = formatTemplate(value as string, vars);
  return <>{text}</>;
}

export function useT() {
  const language = useAppStore((s) => s.language);
  return <K extends keyof typeof currentTranslations>(
    key: K,
    vars?: Record<string, string>,
  ): (typeof currentTranslations)[K] | string => t(key, vars, language);
}
