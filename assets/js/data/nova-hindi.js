// data/nova-hindi.js (NV2, Round C, 2026-12-24): Nova in Hindi and Hinglish. No language model and no network: a fixed map.
//   novaLang(text)            -> "hi" (Devanagari), "hinglish" (Hindi words in Latin letters) or "en"
//   toEnglish(text)           -> the question in the plain English Nova's rules read ("meri chutti kitni bachi hai" -> "my leave how many left")
//   inLang(text, lang)        -> a reply's words in the asker's language, sentence by sentence; a sentence the map doesn't know stays
//                                in English (names of pages, leave types and people always do: the app's own words)
// The answer itself is the same: Hindi changes the words, never what is read or who may read it (data/nova.js runs its privacy check
// on the English form, so "Rohan ki salary kitni hai" is refused as "Rohan's salary" is).
const DEVANAGARI = /[\u0900-\u097F]/;
// \b knows only a-z: a word's edge in any script (Devanagari's vowel signs are marks, \p{M})
const EDGE = "(?:(?<![\\p{L}\\p{M}\\p{N}])(?=[\\p{L}\\p{M}\\p{N}])|(?<=[\\p{L}\\p{M}\\p{N}])(?![\\p{L}\\p{M}\\p{N}]))";
const U = (re) => new RegExp(re.source.replace(/\\b/g, EDGE), `${re.flags.replace("u", "")}u`);
const W = (re) => U(new RegExp(`\\b${re.source}\\b`, re.flags));   // a whole word or phrase, never part of a longer one
// words that are Hindi, not English, when written in Latin letters (one is enough: none of them is an English word)
const HINGLISH = W(/(meri|mera|mere|mujhe|kya|kitni|kitne|kitna|hai|hain|aaj|parso|chutti|chhutti|chuti|chhuttiyan|chuttiyan|batao|bataiye|dikhao|dikhaiye|kholo|kholiye|karo|kar do|kardo|chahiye|kaun|kab|kaise|kahan|liye|wala|wali|hazri|haazri|hajri|tankhwah|tankha|vetan|abhi|banao|bana do|lagao|laga do|yaad|namaste|namaskar|sakti|sakte|baaki|baki|bachi|bache|agli|aane|ghoshna|manzoori|janmdin|janamdin|niti|nahi|nahin)/);
export function novaLang(text) {
  const s = String(text ?? "");
  if (DEVANAGARI.test(s)) return "hi";
  return HINGLISH.test(s.toLowerCase()) ? "hinglish" : "en";
}

// ---------- the question, into English ----------
// whole phrases first (word order differs from English), then single words
const PHRASES = ([
  [/(tum|aap|आप|तुम) (kya|क्या) (kar|कर) (sakti|sakte|सकती|सकते) (ho|hain|हो|हैं)/g, "what can you do"],
  [/^(namaste|namaskar|नमस्ते|नमस्कार)\b.*$/, "hello"],
  [/(agli|aane wali|aanewali|upcoming|अगली|आने वाली) (chhuttiyan|chuttiyan|chhuttiyaan|chhutti|chutti|holidays?|छुट्टियां|छुट्टियाँ|छुट्टी)/g, "upcoming holidays"],
  [/(chhuttiyon|chuttiyon|छुट्टियों) (ki|की) (list|suchi|सूची|लिस्ट)/g, "upcoming holidays"],
  [/(aaj|आज) (kaun|कौन) (chhutti|chutti|leave|छुट्टी) (par|पर) (hai|हैं|है)/g, "who is on leave today"],
  [/(kaun|कौन) (aaj|आज) (chhutti|chutti|leave|छुट्टी) (par|पर) (hai|हैं|है)/g, "who is on leave today"],
  [/(aaj|आज) (kiska|kis ka|किसका) (janmdin|janamdin|birthday|जन्मदिन) (hai|है)/g, "birthdays today"],
  [/(check ?in|चेक इन|hazri|haazri|hajri|हाज़िरी|हाजिरी) (kar do|kardo|karo|kar dijiye|karna hai|laga do|lagao|कर दो|करो|लगा दो|लगाओ)/g, "check me in"],
  [/(check ?out|चेक आउट) (kar do|kardo|karo|kar dijiye|karna hai|कर दो|करो)/g, "check me out"],
  [/(mujhe )?(yaad dila(na|o| do| dena)|याद दिला(ना|ओ| दो| देना))( ki| कि)?/g, "remind me to"],
  [/(padh liya|पढ़ लिया|read) (mark|मार्क) (karo|kar do|करो|कर दो)/g, "mark the latest announcement read"],
  [/(ghoshna|announcement|ऐलान|घोषणा) (ko )?(padha hua|पढ़ा हुआ) (mark )?(karo|kar do|करो|कर दो)/g, "mark the latest announcement read"],
  [/(kya|क्या) (mere|मेरे) (liye|लिए) (kuch|कुछ) (approval|manzoori|मंज़ूरी|मंजूरी) (baaki|baki|बाकी|बाक़ी) (hai|है)/g, "approvals waiting for me"],
  [/(mera|मेरा|meri|मेरी) (manager|मैनेजर) (kaun|कौन) (hai|है)/g, "who is my manager"],
  [/(.+?) (kholo|kholiye|khol do|खोलो|खोलिए|खोल दो)$/, "open $1"],
  [/(\w+) (ki|ka|की|का) (leave|chhutti|chutti|छुट्टी) (approve|मंज़ूर|मंजूर) (karo|kar do|करो|कर दो)/g, "approve $1's leave"],
  [/(\w+) (ki|ka|की|का) (leave|chhutti|chutti|छुट्टी) (reject|नामंज़ूर|नामंजूर) (karo|kar do|करो|कर दो)/g, "reject $1's leave"],
  [/(\w+) (ki|ka|की|का) /g, "$1's "],
]).map(([re, to]) => [U(re), to]);
const WORDS = ([
  [/(chhuttiyan|chuttiyan|chhuttiyaan|chhutti|chutti|chuti|avkash|छुट्टियां|छुट्टियाँ|छुट्टी|अवकाश)/g, "leave"],
  [/(kitni|kitne|kitna|कितनी|कितने|कितना)/g, "how many"],
  [/(bachi|bache|bacha|baaki|baki|बची|बचे|बचा|बाकी|बाक़ी)/g, "left"],
  [/(meri|mera|mere|मेरी|मेरा|मेरे)/g, "my"],
  [/(mujhe|मुझे)/g, "me"],
  [/(parso|परसों)/g, "day after tomorrow"],
  [/(aaj|आज)/g, "today"],
  [/(kal|कल)/g, "tomorrow"],
  [/(hazri|haazri|hajri|hazari|हाज़िरी|हाजिरी|उपस्थिति)/g, "attendance"],
  [/(tankhwah|tankha|vetan|वेतन|तनख्वाह|तनख़्वाह|सैलरी)/g, "salary"],
  [/(पेस्लिप|पे स्लिप)/g, "payslip"],
  [/(kaam|काम|कार्य)/g, "tasks"],
  [/(manzoori|मंज़ूरी|मंजूरी|स्वीकृति)/g, "approvals"],
  [/(ghoshna|घोषणा|ऐलान|सूचनाएं|सूचना)/g, "announcements"],
  [/(janmdin|janamdin|जन्मदिन)/g, "birthday"],
  [/(niti|नीति)/g, "policy"],
  [/(manager|मैनेजर|प्रबंधक)/g, "manager"],
  [/(dikhao|dikhaiye|dikha do|batao|bataiye|bata do|दिखाओ|दिखाइए|बताओ|बताइए|बता दो)/g, "show"],
  [/(kaun|कौन)/g, "who"],
  [/(beemar|bimar|बीमार)/g, "sick"],
  [/(ghar se kaam|घर से काम)/g, "work from home"],
  [/(aadha din|आधा दिन)/g, "half day"],
  [/(ticket|टिकट)/g, "ticket"],
  [/(chart|चार्ट|graph|ग्राफ)/g, "chart"],
  [/(is mahine|इस महीने)/g, "this month"],
  [/(late|लेट|देर)/g, "late"],
  [/\b(hai|hain|ho|है|हैं|हो|kya|क्या|ki|ka|ke|की|का|के|ko|को|se|से|par|पर|please|plz|zara|ज़रा|जरा)\b/g, " "],
]).map(([re, to]) => [W(re), to]);
// a request said with a verb at the end: the verb goes first, as English puts it
const ASK_VERB = W(/(chahiye|chaahiye|lagao|laga do|lagwa do|apply karo|apply kar do|चाहिए|लगाओ|लगा दो)/);
const RAISE_VERB = W(/(banao|bana do|banaiye|raise karo|raise kar do|daalo|dal do|log karo|बनाओ|बना दो|डालो)/);
const REASON = /^(.*?)\s*(\S+(?:\s+\S+){0,5}?)\s+(?:ke liye|ki wajah se|के लिए|की वजह से)\s*(.*)$/;
export function toEnglish(text) {
  let s = ` ${String(text ?? "").toLowerCase().replace(/[।?!]+/g, " ").replace(/\s+/g, " ").trim()} `;
  let lead = "";
  if (ASK_VERB.test(s) && /(chutti|chhutti|leave|छुट्टी|wfh|ghar se kaam|घर से काम)/.test(s)) { lead = "apply "; s = s.replace(ASK_VERB, " "); }
  else if (RAISE_VERB.test(s) && /(ticket|टिकट|complaint|shikayat|शिकायत)/.test(s)) { lead = "raise "; s = s.replace(RAISE_VERB, " "); }
  // "X ke liye": the reason, said last in English ("because X")
  let because = "";
  const r = REASON.exec(s.trim());
  if (r && lead === "apply ") {
    const words = r[2].split(" "), keep = [];
    while (words.length && /^(leave|chutti|chhutti|casual|sick|earned|wfh|tomorrow|today|kal|aaj|parso|मेरी|meri)$/.test(words[0])) keep.push(words.shift());
    because = words.join(" ");
    s = ` ${r[1]} ${keep.join(" ")} ${r[3]} `;
  }
  for (const [re, to] of PHRASES) s = ` ${s.trim().replace(re, to)} `;
  if (!/^ (approve|reject) /.test(s)) for (const [re, to] of WORDS) s = s.replace(re, ` ${to} `);
  else s = s.replace(W(/(hai|है)/g), " ");
  const english = `${lead}${s}${because ? ` because ${because}` : ""}`.replace(/\s+/g, " ").trim();
  return english;
}

// ---------- the reply, out of English ----------
// [English sentence (anchored), Hindi, Hinglish]; $1.. are the sentence's own parts (names, numbers, dates stay as they are)
const SAY = [
  [/^Here is your leave balance:$/, "आपकी बची हुई छुट्टियाँ:", "Aapki bachi hui chhuttiyan:"],
  [/^I couldn't find a leave balance for you yet\.$/, "आपकी छुट्टियों का हिसाब अभी नहीं मिला।", "Aapki chhuttiyon ka hisaab abhi nahi mila."],
  [/^I'll open the leave form for you\.$/, "मैं आपके लिए छुट्टी का फ़ॉर्म खोल देती हूँ।", "Main aapke liye chhutti ka form khol deti hoon."],
  [/^Pick the type and the days there; your balance is shown as you go\.$/, "वहाँ प्रकार और दिन चुनें; आपकी बची छुट्टियाँ साथ में दिखती हैं।", "Wahan type aur din chuniye; bachi chhuttiyan saath mein dikhti hain."],
  [/^You checked in at (.+)\.$/, "आपने $1 पर चेक इन किया।", "Aapne $1 par check in kiya."],
  [/^You haven't checked in yet\.$/, "आपने अभी चेक इन नहीं किया है।", "Aapne abhi check in nahi kiya hai."],
  [/^You haven't checked in yet, and it's past your start\.$/, "आपने अभी चेक इन नहीं किया है, और आपका समय निकल चुका है।", "Aapne abhi check in nahi kiya, aur aapka time nikal chuka hai."],
  [/^You're done for today: (.+) to (.+)\.$/, "आज का काम पूरा: $1 से $2 तक।", "Aaj ka kaam poora: $1 se $2 tak."],
  [/^You're on leave today\.$/, "आज आप छुट्टी पर हैं।", "Aaj aap chhutti par hain."],
  [/^Today is a day off: (.+)\.$/, "आज छुट्टी का दिन है: $1।", "Aaj chhutti ka din hai: $1."],
  [/^Today is a day off\.$/, "आज छुट्टी का दिन है।", "Aaj chhutti ka din hai."],
  [/^There's nothing to mark today\.$/, "आज हाज़िरी लगाने को कुछ नहीं है।", "Aaj hazri lagane ko kuch nahi hai."],
  [/^Check in on your dashboard\.$/, "अपने डैशबोर्ड पर चेक इन करें।", "Apne dashboard par check in kijiye."],
  [/^You have no open tasks\.$/, "आपका कोई काम बाकी नहीं है।", "Aapka koi kaam baaki nahi hai."],
  [/^You have (\d+) open tasks?: (\d+) overdue, (\d+) due today\.$/, "आपके $1 काम बाकी हैं: $2 देर से, $3 आज के।", "Aapke $1 kaam baaki hain: $2 overdue, $3 aaj ke."],
  [/^Your latest payslip is for (.+): net pay (₹[\d,]+)(.*)\.$/, "आपकी सबसे नई पेस्लिप $1 की है: नेट वेतन $2$3।", "Aapki latest payslip $1 ki hai: net pay $2$3."],
  [/^You have no payslip yet\.$/, "आपकी अभी कोई पेस्लिप नहीं है।", "Aapki abhi koi payslip nahi hai."],
  [/^Your payslips, with every line of pay and deductions, are on My payslips\.$/, "पूरी पेस्लिप, हर कटौती के साथ, My payslips पर है।", "Poori payslip, har deduction ke saath, My payslips par hai."],
  [/^Your manager is (.+)\.$/, "आपके मैनेजर $1 हैं।", "Aapke manager $1 hain."],
  [/^Your leave and other requests go to them first\.$/, "आपकी छुट्टी और बाकी अर्ज़ियाँ पहले उन्हीं के पास जाती हैं।", "Aapki leave aur baaki requests pehle unke paas jaati hain."],
  [/^You have no manager on record, so your requests go to HR\.$/, "आपका कोई मैनेजर दर्ज नहीं है, इसलिए आपकी अर्ज़ियाँ HR के पास जाती हैं।", "Aapka koi manager darj nahi hai, isliye requests HR ke paas jaati hain."],
  [/^The next holidays:$/, "आने वाली छुट्टियाँ:", "Aane wali chhuttiyan:"],
  [/^There are no more holidays on the calendar\.$/, "कैलेंडर में अब कोई छुट्टी नहीं है।", "Calendar mein ab koi chhutti nahi hai."],
  [/^Waiting for your decision: (.+)\.$/, "आपके फ़ैसले का इंतज़ार: $1।", "Aapke faisle ka intezaar: $1."],
  [/^Nothing waits for your decision right now\.$/, "अभी आपके फ़ैसले के लिए कुछ नहीं है।", "Abhi aapke faisle ke liye kuch nahi hai."],
  [/^Nothing waits for your decision: you have no approvals to give\.$/, "आपके फ़ैसले के लिए कुछ नहीं है: आपको कोई मंज़ूरी नहीं देनी।", "Aapke faisle ke liye kuch nahi hai: koi approval nahi dena."],
  [/^The latest announcements:$/, "नई घोषणाएँ:", "Nayi announcements:"],
  [/^There are no announcements right now\.$/, "अभी कोई घोषणा नहीं है।", "Abhi koi announcement nahi hai."],
  [/^Here is (.+)\.$/, "यह रहा $1।", "Yeh raha $1."],
  [/^These pages match:$/, "ये पेज मिलते हैं:", "Yeh pages milte hain:"],
  [/^I couldn't find a page by that name that you can open\.$/, "इस नाम का कोई पेज नहीं मिला जो आप खोल सकें।", "Is naam ka koi page nahi mila jo aap khol sakein."],
  [/^I can only tell you about your own records, so I can't share (.+)'s (.+)\.$/, "मैं सिर्फ़ आपके अपने रिकॉर्ड बता सकती हूँ, इसलिए $1 की $2 नहीं बता सकती।", "Main sirf aapke apne records bata sakti hoon, isliye $1 ki $2 nahi bata sakti."],
  [/^Sorry, I didn't understand that\.$/, "माफ़ कीजिए, मैं समझ नहीं पाई।", "Sorry, main samajh nahi paayi."],
  [/^Try one of these, or ask me to open a page\.$/, "इनमें से कुछ पूछें, या कोई पेज खोलने को कहें।", "Inmein se kuch poochiye, ya koi page kholne ko kahiye."],
  [/^These pages might help:$/, "ये पेज काम आ सकते हैं:", "Yeh pages kaam aa sakte hain:"],
  [/^Good (morning|afternoon|evening), (.+)\.$/, "नमस्ते, $2।", "Namaste, $2."],
  [/^I'm Nova\.$/, "मैं नोवा हूँ।", "Main Nova hoon."],
  [/^Shall I add "(.+)" to your personal to-do list\?$/, "क्या मैं \"$1\" आपकी निजी टू-डू सूची में जोड़ दूँ?", "Kya main \"$1\" aapki to-do list mein jod doon?"],
  [/^Only you will see it\.$/, "इसे सिर्फ़ आप देखेंगे।", "Ise sirf aap dekhenge."],
  [/^Shall I check you in at (.+)\?$/, "क्या मैं आपको $1 पर चेक इन कर दूँ?", "Kya main aapko $1 par check in kar doon?"],
  [/^Shall I check you out now\?$/, "क्या मैं अभी आपको चेक आउट कर दूँ?", "Kya main abhi aapko check out kar doon?"],
  [/^Your location is read once, when you press Confirm(.*)\.$/, "आपकी लोकेशन एक बार पढ़ी जाएगी, जब आप Confirm दबाएँगे।", "Aapki location ek baar padhi jaayegi, jab aap Confirm dabayenge."],
  [/^Shall I send this leave request\?$/, "क्या मैं यह छुट्टी की अर्ज़ी भेज दूँ?", "Kya main yeh leave request bhej doon?"],
  [/^Shall I raise an IT request: "(.+)"\?$/, "क्या मैं IT के लिए अर्ज़ी बना दूँ: \"$1\"?", "Kya main IT request bana doon: \"$1\"?"],
  [/^Shall I raise an HR ticket \((.+)\): "(.+)"\?$/, "क्या मैं HR टिकट ($1) बना दूँ: \"$2\"?", "Kya main HR ticket ($1) bana doon: \"$2\"?"],
  [/^Shall I (approve|reject) (.+)'s request (\S+): (.+)\?$/, "क्या मैं $2 की अर्ज़ी $3 ($4) पर फ़ैसला दूँ: $1?", "Kya main $2 ki request $3 ($4) $1 kar doon?"],
  [/^Shall I mark "(.+)" as read\?$/, "क्या मैं \"$1\" को पढ़ा हुआ मान लूँ?", "Kya main \"$1\" ko padha hua mark kar doon?"],
  [/^Shall I open (.+)\?$/, "क्या मैं $1 खोल दूँ?", "Kya main $1 khol doon?"],
  [/^All right, nothing was changed\.$/, "ठीक है, कुछ नहीं बदला गया।", "Theek hai, kuch nahi badla."],
  [/^Added "(.+)" to your to-do list\.$/, "\"$1\" आपकी टू-डू सूची में जुड़ गया।", "\"$1\" aapki to-do list mein jud gaya."],
  [/^Checked in at (.+)\.$/, "$1 पर चेक इन हो गया।", "$1 par check in ho gaya."],
  [/^Checked out\.$/, "चेक आउट हो गया।", "Check out ho gaya."],
  [/^Location not captured\.$/, "लोकेशन नहीं मिली।", "Location nahi mili."],
  [/^Leave request (\S+) sent\.$/, "छुट्टी की अर्ज़ी $1 भेज दी गई।", "Leave request $1 bhej di gayi."],
  [/^Marked as read\.$/, "पढ़ा हुआ मान लिया।", "Padha hua mark ho gaya."],
  [/^(Approved|Rejected) (\S+)\.$/, "$2 पर फ़ैसला हो गया: $1।", "$2: $1 ho gaya."],
  [/^Who is on leave today:$/, "आज छुट्टी पर:", "Aaj chhutti par:"],
  [/^Nobody you can see is on leave today\.$/, "आज कोई छुट्टी पर नहीं है (जिन्हें आप देख सकते हैं)।", "Aaj koi chhutti par nahi hai."],
  [/^Birthdays today:$/, "आज जन्मदिन:", "Aaj birthday:"],
  [/^No birthday today\.$/, "आज किसी का जन्मदिन नहीं है।", "Aaj kisi ka birthday nahi hai."],
  [/^This month so far: (.+)\.$/, "इस महीने अब तक: $1।", "Is mahine ab tak: $1."],
  [/^You have (\d+) late marks? this month(.*)\.$/, "इस महीने आपके $1 लेट मार्क हैं$2।", "Is mahine aapke $1 late mark hain$2."],
  [/^The IT desk sees it at once\.$/, "IT डेस्क इसे तुरंत देखेगा।", "IT desk ise turant dekhega."],
  [/^HR answers it on My requests, Helpdesk\.$/, "HR इसका जवाब My requests, Helpdesk पर देगा।", "HR iska jawab My requests, Helpdesk par dega."],
  [/^You're already checked in\.$/, "आप पहले से चेक इन हैं।", "Aap pehle se check in hain."],
  [/^Say "check me out" when you finish\.$/, "काम ख़त्म होने पर \"check out kar do\" कहें।", "Kaam khatam hone par \"check out kar do\" kahiye."],
  [/^You aren't checked in, so there's nothing to check out of\.$/, "आप चेक इन नहीं हैं, इसलिए चेक आउट करने को कुछ नहीं है।", "Aap check in nahi hain, isliye check out karne ko kuch nahi hai."],
  [/^No leave request waits for your decision\.$/, "आपके फ़ैसले के लिए कोई छुट्टी की अर्ज़ी नहीं है।", "Aapke faisle ke liye koi leave request nahi hai."],
  [/^You have no unread announcement\.$/, "आपकी कोई घोषणा बिना पढ़ी नहीं है।", "Aapki koi announcement unread nahi hai."],
  [/^You have no open ticket\.$/, "आपका कोई टिकट खुला नहीं है।", "Aapka koi ticket khula nahi hai."],
  [/^You have (\d+) open helpdesk tickets? and (\d+) open IT requests?\.$/, "आपके $1 हेल्पडेस्क टिकट और $2 IT अर्ज़ियाँ खुली हैं।", "Aapke $1 helpdesk ticket aur $2 IT request khule hain."],
  [/^I can help with your own leave, attendance, tasks or payslips\.$/, "मैं आपकी अपनी छुट्टी, हाज़िरी, काम या पेस्लिप में मदद कर सकती हूँ।", "Main aapki apni leave, hazri, kaam ya payslip mein madad kar sakti hoon."],
  [/^If your work needs it, the page you may open is below\.$/, "अगर काम के लिए ज़रूरी है, तो जो पेज आप खोल सकते हैं वह नीचे है।", "Agar kaam ke liye zaroori hai, to jo page aap khol sakte hain woh neeche hai."],
  [/^I can tell you only about your own leave\.$/, "मैं सिर्फ़ आपकी अपनी छुट्टी के बारे में बता सकती हूँ।", "Main sirf aapki apni leave ke baare mein bata sakti hoon."],
  [/^Your manager and HR see who is away\.$/, "कौन छुट्टी पर है, यह आपके मैनेजर और HR देखते हैं।", "Kaun chhutti par hai, yeh aapke manager aur HR dekhte hain."],
  [/^Your hours worked, day by day, over the last two weeks:$/, "पिछले दो हफ़्तों में हर दिन के आपके काम के घंटे:", "Pichhle do hafton mein har din ke aapke kaam ke ghante:"],
  [/^Your attendance this month, by day type:$/, "इस महीने आपकी हाज़िरी, दिन के प्रकार से:", "Is mahine aapki hazri, din ke type se:"],
  [/^Your approved leave in (\d{4}), by type:$/, "$1 में आपकी मंज़ूर छुट्टियाँ, प्रकार से:", "$1 mein aapki approved leave, type se:"],
  [/^These policies apply to you:$/, "ये नीतियाँ आप पर लागू होती हैं:", "Yeh policies aap par laagu hoti hain:"],
  [/^Sent to HR as (\S+)\.$/, "HR को $1 के रूप में भेज दिया।", "HR ko $1 ke roop mein bhej diya."],
  [/^IT request (\S+) raised\.$/, "IT अर्ज़ी $1 बन गई।", "IT request $1 ban gayi."],
  [/^Opening (.+)\.$/, "$1 खोल रही हूँ।", "$1 khol rahi hoon."],
  // "what can you do" (data/nova.js capabilities) and a policy's first lines (its title and text stay as published)
  [/^I can tell you your leave balance, .+ to-do list\.$/, "मैं आपकी बची छुट्टियाँ, आज की हाज़िरी, आपके काम, आपकी नई सैलरी स्लिप, आपके मैनेजर, आने वाली छुट्टियाँ, आपके फ़ैसले के लिए रुकी चीज़ें और आपकी IT अर्ज़ियाँ बता सकती हूँ, कोई पेज खोल सकती हूँ, या आपकी टू-डू सूची में काम जोड़ सकती हूँ।", "Main aapki bachi chhuttiyan, aaj ki hazri, aapke kaam, aapki latest payslip, aapke manager, aane wali chhuttiyan, aapke decision ke liye ruki cheezein aur aapki IT requests bata sakti hoon, koi page khol sakti hoon, ya aapki to-do list mein kaam jod sakti hoon."],
  [/^I can also check you in or out, .+ hours or leave, approve or reject .+ on leave today\.$/, "मैं आपका चेक इन या चेक आउट कर सकती हूँ, छुट्टी की अर्ज़ी दे सकती हूँ, IT या HR टिकट बना सकती हूँ, घोषणा पढ़ी हुई कर सकती हूँ, नीति समझा सकती हूँ, आपकी हाज़िरी, घंटों या छुट्टी का चार्ट बना सकती हूँ, आपके लिए रुकी छुट्टी की अर्ज़ी मंज़ूर या नामंज़ूर कर सकती हूँ और बता सकती हूँ कि आज कौन छुट्टी पर है।", "Main aapka check in ya check out kar sakti hoon, leave apply kar sakti hoon, IT ya HR ticket bana sakti hoon, announcement read mark kar sakti hoon, policy samjha sakti hoon, aapki hazri, hours ya leave ka chart bana sakti hoon, aapke liye ruki leave request approve ya reject kar sakti hoon aur bata sakti hoon ki aaj kaun chhutti par hai."],
  [/^I can also check you in or out, .+ hours or leave\.$/, "मैं आपका चेक इन या चेक आउट कर सकती हूँ, छुट्टी की अर्ज़ी दे सकती हूँ, IT या HR टिकट बना सकती हूँ, घोषणा पढ़ी हुई कर सकती हूँ, नीति समझा सकती हूँ और आपकी हाज़िरी, घंटों या छुट्टी का चार्ट बना सकती हूँ।", "Main aapka check in ya check out kar sakti hoon, leave apply kar sakti hoon, IT ya HR ticket bana sakti hoon, announcement read mark kar sakti hoon, policy samjha sakti hoon aur aapki hazri, hours ya leave ka chart bana sakti hoon."],
  [/^You can ask in Hindi or Hinglish too\.$/, "आप हिंदी या हिंग्लिश में भी पूछ सकते हैं।", "Aap Hindi ya Hinglish mein bhi pooch sakte hain."],
  [/^(.{2,80}), version (\d+): (.+)$/, "$1 (संस्करण $2): $3", "Yeh hai $1 (version $2): $3"],
];
const sentences = (t) => String(t ?? "").split(/(?<=[.!?])\s+/).map((s) => s.trim()).filter(Boolean);   // a colon (a time, a list's lead-in) never splits
export function inLang(text, lang) {
  if (lang !== "hi" && lang !== "hinglish") return text;
  const col = lang === "hi" ? 1 : 2;
  return sentences(text).map((s) => { const row = SAY.find(([re]) => re.test(s)); return row ? s.replace(row[0], row[col]) : s; }).join(" ");
}