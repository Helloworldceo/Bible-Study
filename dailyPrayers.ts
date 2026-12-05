// Prayer of the day for the Discord daily post. getPrayerForDate() picks a
// different entry every calendar day (UTC, same as getVerseForDate in
// discordVerses.ts). The pool has 31 entries and the verse pool 136; since
// those share no factor, the same verse + prayer pairing only comes round
// again after 31 x 136 days (over 11 years).
//
// The Amharic text here is new; have a native speaker read it through
// before relying on it.
export interface DailyPrayer {
  titleEn: string;
  titleAm: string;
  en: string;
  am: string;
}

export const DAILY_PRAYER_POOL: DailyPrayer[] = [
  {
    titleEn: 'Trust', titleAm: 'መታመን',
    en: "Faithful Father, I place this day in Your hands. Where I cannot see the way, teach me to trust You more than my own understanding. Lead my steps, and let my heart rest in Your care. In Jesus' name, Amen.",
    am: 'የታመንህ አባት ሆይ፥ ይህን ቀን በእጅህ አደራ እሰጣለሁ። መንገዱን ማየት በማልችልበት ጊዜ ከራሴ ማስተዋል ይልቅ አንተን እንድታመን አስተምረኝ። እርምጃዬን ምራ፥ ልቤም በአንተ እንክብካቤ ያርፍ። በኢየሱስ ስም፥ አሜን።',
  },
  {
    titleEn: 'Peace', titleAm: 'ሰላም',
    en: "Prince of Peace, quiet the noise in my mind and the worry in my heart. Guard my thoughts with Your peace, which passes all understanding, and make me a peacemaker wherever I go today. In Jesus' name, Amen.",
    am: 'የሰላም አለቃ ሆይ፥ በአእምሮዬ ያለውን ሁከትና በልቤ ያለውን ጭንቀት ጸጥ አሰኝ። አእምሮን ሁሉ በሚያልፍ ሰላምህ ሐሳቤን ጠብቅ፤ ዛሬም በምሄድበት ሁሉ ሰላምን የማደርግ አድርገኝ። በኢየሱስ ስም፥ አሜን።',
  },
  {
    titleEn: 'Strength', titleAm: 'ብርታት',
    en: "Lord, You are my strength when I am weak. Renew me today, lift my tired spirit, and help me run and not grow weary, walk and not faint. In Jesus' name, Amen.",
    am: 'ጌታ ሆይ፥ በደከምሁ ጊዜ ብርታቴ አንተ ነህ። ዛሬ አድሰኝ፥ የደከመውን መንፈሴን አንሣ፤ እንድሮጥ እንዳልታክትም፥ እንድሄድ እንዳልደክምም እርዳኝ። በኢየሱስ ስም፥ አሜን።',
  },
  {
    titleEn: 'Gratitude', titleAm: 'ምስጋና',
    en: "Generous God, thank You for the gift of this new morning, for breath, for family, and for Your mercies that are new every day. Give me a thankful heart that notices Your goodness in small things. In Jesus' name, Amen.",
    am: 'ቸር አምላክ ሆይ፥ ስለዚህ አዲስ ማለዳ፥ ስለ እስትንፋሴ፥ ስለ ቤተሰቤና በየማለዳው ስለሚታደሰው ምሕረትህ አመሰግንሃለሁ። በትንሽ ነገርም ቸርነትህን የሚያስተውል አመስጋኝ ልብ ስጠኝ። በኢየሱስ ስም፥ አሜን።',
  },
  {
    titleEn: 'Guidance', titleAm: 'መመሪያ',
    en: "Shepherd of my soul, Your word is a lamp to my feet. Before every choice I make today, speak to me and show me the path that pleases You. In Jesus' name, Amen.",
    am: 'የነፍሴ እረኛ ሆይ፥ ቃልህ ለእግሬ መብራት ነው። ዛሬ ከማደርገው ውሳኔ ሁሉ በፊት ተናገረኝ፤ አንተን ደስ የሚያሰኘውንም መንገድ አሳየኝ። በኢየሱስ ስም፥ አሜን።',
  },
  {
    titleEn: 'Forgiveness', titleAm: 'ይቅርታ',
    en: "Merciful Father, thank You for forgiving me through Christ. Search my heart, cleanse me from every hidden fault, and give me grace to forgive others as You have forgiven me. In Jesus' name, Amen.",
    am: 'መሐሪ አባት ሆይ፥ በክርስቶስ በኩል ይቅር ስላልከኝ አመሰግንሃለሁ። ልቤን መርምር፥ ከተሰወረ በደል ሁሉ አንጻኝ፤ አንተ ይቅር እንዳልከኝ እኔም ሌሎችን ይቅር እንድል ጸጋን ስጠኝ። በኢየሱስ ስም፥ አሜን።',
  },
  {
    titleEn: 'Love', titleAm: 'ፍቅር',
    en: "God of love, fill me with Your love today so that it overflows to the people around me. Make me patient, kind, and quick to listen, and let others see Christ in how I treat them. In Jesus' name, Amen.",
    am: 'የፍቅር አምላክ ሆይ፥ በዙሪያዬ ወዳሉት ሰዎች እንዲፈስስ ዛሬ በፍቅርህ ሙላኝ። ታጋሽ፥ ቸርና ለመስማት የፈጠንሁ አድርገኝ፤ ሰዎችም በምይዛቸው መንገድ ክርስቶስን ይዩ። በኢየሱስ ስም፥ አሜን።',
  },
  {
    titleEn: 'Family', titleAm: 'ቤተሰብ',
    en: "Heavenly Father, I lift up my family to You. Protect our home, bind our hearts together in love, and let Your presence be the center of all we do. In Jesus' name, Amen.",
    am: 'የሰማዩ አባት ሆይ፥ ቤተሰቤን ወደ አንተ አቀርባለሁ። ቤታችንን ጠብቅ፥ ልባችንን በፍቅር አስተሳስር፤ የምናደርገውም ሁሉ ማእከሉ ህልውናህ ይሁን። በኢየሱስ ስም፥ አሜን።',
  },
  {
    titleEn: 'Wisdom', titleAm: 'ጥበብ',
    en: "Lord, You give wisdom generously to all who ask. I ask You now for wisdom in my work, my words, and my relationships, so that I may honor You in everything. In Jesus' name, Amen.",
    am: 'ጌታ ሆይ፥ ለሚለምኑህ ሁሉ ጥበብን በልግስና ትሰጣለህ። በሁሉም ነገር አንተን አከብርህ ዘንድ በሥራዬ፥ በንግግሬና ከሰዎች ጋር ባለኝ ግንኙነት ጥበብን እለምንሃለሁ። በኢየሱስ ስም፥ አሜን።',
  },
  {
    titleEn: 'Comfort', titleAm: 'መጽናናት',
    en: "God of all comfort, draw near to everyone who is grieving or hurting today. Bind up the broken-hearted, wipe away their tears, and let them know they are not alone. In Jesus' name, Amen.",
    am: 'የመጽናናት ሁሉ አምላክ ሆይ፥ ዛሬ ለሚያዝኑና ለሚጎዱ ሁሉ ቅረብ። ልባቸው የተሰበረውን ጠግን፥ እንባቸውን አብስ፤ ብቻቸውን እንዳልሆኑም ይወቁ። በኢየሱስ ስም፥ አሜን።',
  },
  {
    titleEn: 'Courage', titleAm: 'ድፍረት',
    en: "Mighty God, You have not given me a spirit of fear, but of power, love, and a sound mind. Give me courage to face today's challenges, knowing that You go before me. In Jesus' name, Amen.",
    am: 'ኃያል አምላክ ሆይ፥ የኃይልና የፍቅር ራስንም የመግዛት መንፈስ እንጂ የፍርሃት መንፈስ አልሰጠኸኝም። አንተ በፊቴ እንደምትሄድ አውቄ የዛሬን ፈተና እንድጋፈጥ ድፍረትን ስጠኝ። በኢየሱስ ስም፥ አሜን።',
  },
  {
    titleEn: 'Hope', titleAm: 'ተስፋ',
    en: "God of hope, fill me with joy and peace as I trust in You. When circumstances look dark, remind me that Your promises never fail and that my future is secure in Christ. In Jesus' name, Amen.",
    am: 'የተስፋ አምላክ ሆይ፥ በአንተ ስታመን በደስታና በሰላም ሙላኝ። ሁኔታዎች ሲጨልሙ የተስፋ ቃልህ እንደማይወድቅና የወደፊት ሕይወቴ በክርስቶስ የተጠበቀ እንደሆነ አስታውሰኝ። በኢየሱስ ስም፥ አሜን።',
  },
  {
    titleEn: 'Daily Bread', titleAm: 'የዕለት እንጀራ',
    en: "Lord, You know what I need before I ask. Thank You for providing for me day by day. Help me to be content, to share with those in need, and to seek Your kingdom first. In Jesus' name, Amen.",
    am: 'ጌታ ሆይ፥ ሳልለምንህ የሚያስፈልገኝን ታውቃለህ። ዕለት ዕለት ስለምታሟላልኝ አመሰግንሃለሁ። እንድረካ፥ ለተቸገሩ እንዳካፍልና አስቀድሜ መንግሥትህን እንድፈልግ እርዳኝ። በኢየሱስ ስም፥ አሜን።',
  },
  {
    titleEn: 'Healing', titleAm: 'ፈውስ',
    en: "Great Physician, I pray for all who are sick in body, mind, or spirit. Bring Your healing touch, strengthen the weary, and give wisdom to those who care for them. In Jesus' name, Amen.",
    am: 'ታላቅ ባለመድኃኒት ሆይ፥ በሥጋ፥ በአእምሮ ወይም በመንፈስ ለታመሙ ሁሉ እጸልያለሁ። የፈውስ እጅህን ዘርጋ፥ የደከሙትን አበርታ፤ ለሚንከባከቧቸውም ጥበብን ስጥ። በኢየሱስ ስም፥ አሜን።',
  },
  {
    titleEn: 'The Church', titleAm: 'ቤተ ክርስቲያን',
    en: 'Lord Jesus, bless Your church around the world. Unite us in love, make us faithful to Your word, and use us to bring light and hope to our communities. In Your name, Amen.',
    am: 'ጌታ ኢየሱስ ሆይ፥ በዓለም ዙሪያ ያለችውን ቤተ ክርስቲያንህን ባርክ። በፍቅር አንድ አድርገን፥ ለቃልህ የታመንን አድርገን፤ ለማኅበረሰባችንም ብርሃንና ተስፋ እንድናመጣ ተጠቀምብን። በስምህ፥ አሜን።',
  },
  {
    titleEn: 'Our Work', titleAm: 'ሥራችን',
    en: "Father, I dedicate my work today to You. Help me to do it with honesty, diligence, and joy, as working for You and not for people. Bless the work of my hands. In Jesus' name, Amen.",
    am: 'አባት ሆይ፥ የዛሬን ሥራዬን ለአንተ እሰጣለሁ። ለሰው ሳይሆን ለአንተ እንደምሠራ በታማኝነት፥ በትጋትና በደስታ እንድሠራ እርዳኝ። የእጄንም ሥራ ባርክ። በኢየሱስ ስም፥ አሜን።',
  },
  {
    titleEn: 'Patience', titleAm: 'ትዕግሥት',
    en: "Lord, teach me to wait on Your timing. When I am restless or frustrated, give me patience with others and with myself, and help me trust that You are working all things for good. In Jesus' name, Amen.",
    am: 'ጌታ ሆይ፥ ጊዜህን እንድጠብቅ አስተምረኝ። ስቸኩልና ስበሳጭ ለሌሎችም ለራሴም ትዕግሥትን ስጠኝ፤ ሁሉን ለበጎ እንደምትሠራ እንድታመንም እርዳኝ። በኢየሱስ ስም፥ አሜን።',
  },
  {
    titleEn: 'Faith', titleAm: 'እምነት',
    en: "Lord, I believe; help my unbelief. Strengthen my faith today so that I walk by faith and not by sight, holding on to Your word even when I do not understand. In Jesus' name, Amen.",
    am: 'ጌታ ሆይ፥ አምናለሁ፤ አለማመኔን እርዳው። ባልገባኝ ጊዜ እንኳ ቃልህን ይዤ በማየት ሳይሆን በእምነት እንድመላለስ ዛሬ እምነቴን አጽና። በኢየሱስ ስም፥ አሜን።',
  },
  {
    titleEn: 'Humility', titleAm: 'ትሕትና',
    en: 'Lord Jesus, You humbled Yourself and became a servant. Remove pride from my heart, teach me to put others first, and let me serve gladly in Your name. Amen.',
    am: 'ጌታ ኢየሱስ ሆይ፥ ራስህን ዝቅ አድርገህ አገልጋይ ሆንህ። ትዕቢትን ከልቤ አርቅ፥ ሌሎችን እንዳስቀድም አስተምረኝ፤ በስምህም በደስታ እንዳገለግል አድርገኝ። አሜን።',
  },
  {
    titleEn: 'Protection', titleAm: 'ጥበቃ',
    en: "Almighty God, my refuge and fortress, cover me and my loved ones with Your protection today. Guard us as we travel, keep us from harm, and deliver us from evil. In Jesus' name, Amen.",
    am: 'ሁሉን የምትችል አምላክ፥ መጠጊያዬና አምባዬ ሆይ፥ ዛሬ እኔንና የምወዳቸውን በጥበቃህ ሸፍነን። በጉዞአችን ጠብቀን፥ ከጉዳት ሰውረን፤ ከክፉም አድነን። በኢየሱስ ስም፥ አሜን።',
  },
  {
    titleEn: 'Joy', titleAm: 'ደስታ',
    en: "Lord, this is the day You have made; I will rejoice and be glad in it. Let Your joy be my strength, and help me carry that joy to someone who needs it today. In Jesus' name, Amen.",
    am: 'ጌታ ሆይ፥ አንተ የሠራሃት ቀን ይህች ናት፤ ሐሤት አደርጋለሁ፥ በእርስዋም ደስ ይለኛል። ደስታህ ብርታቴ ይሁን፤ ዛሬም ለሚያስፈልገው ሰው ይህን ደስታ እንዳደርስ እርዳኝ። በኢየሱስ ስም፥ አሜን።',
  },
  {
    titleEn: 'Our Nation', titleAm: 'ሀገራችን',
    en: "Sovereign Lord, I pray for our nation and its leaders. Grant them wisdom, justice, and humility. Bring peace to our land, comfort to the suffering, and unity among our people. In Jesus' name, Amen.",
    am: 'ሉዓላዊ ጌታ ሆይ፥ ስለ ሀገራችንና ስለ መሪዎቿ እጸልያለሁ። ጥበብን፥ ፍትሕንና ትሕትናን ስጣቸው። ለምድራችን ሰላምን፥ ለሚሠቃዩት መጽናናትን፥ ለሕዝባችንም አንድነትን አምጣ። በኢየሱስ ስም፥ አሜን።',
  },
  {
    titleEn: 'The Holy Spirit', titleAm: 'መንፈስ ቅዱስ',
    en: 'Holy Spirit, fill me afresh today. Grow in me love, joy, peace, patience, kindness, goodness, faithfulness, gentleness, and self-control. Lead me into all truth. Amen.',
    am: 'መንፈስ ቅዱስ ሆይ፥ ዛሬ እንደገና ሙላኝ። ፍቅርን፥ ደስታን፥ ሰላምን፥ ትዕግሥትን፥ ቸርነትን፥ በጎነትን፥ እምነትን፥ የዋህነትንና ራስን መግዛትን በእኔ ውስጥ አሳድግ። ወደ እውነትም ሁሉ ምራኝ። አሜን።',
  },
  {
    titleEn: 'Friends', titleAm: 'ወዳጆች',
    en: "Lord, thank You for the friends You have placed in my life. Help us to encourage one another, pray for one another, and grow together in faith. Bless each of them today. In Jesus' name, Amen.",
    am: 'ጌታ ሆይ፥ በሕይወቴ ስላኖርካቸው ወዳጆች አመሰግንሃለሁ። እርስ በርሳችን እንድንበረታታ፥ አንዳችን ለሌላው እንድንጸልይና በእምነት አብረን እንድናድግ እርዳን። ዛሬ እያንዳንዳቸውን ባርክ። በኢየሱስ ስም፥ አሜን።',
  },
  {
    titleEn: 'A Clean Heart', titleAm: 'ንጹሕ ልብ',
    en: "Create in me a clean heart, O God, and renew a right spirit within me. Guard my eyes, my words, and my thoughts, and help me walk in holiness today. In Jesus' name, Amen.",
    am: 'አቤቱ፥ ንጹሕ ልብን ፍጠርልኝ፥ የቀናውንም መንፈስ በውስጤ አድስ። ዓይኔን፥ ንግግሬንና ሐሳቤን ጠብቅ፤ ዛሬም በቅድስና እንድመላለስ እርዳኝ። በኢየሱስ ስም፥ አሜን።',
  },
  {
    titleEn: 'Young People', titleAm: 'ወጣቶች',
    en: "Father, bless the young people and students in our community. Give them clear minds to learn, strong faith to stand, and good friends to walk with. Keep them close to You. In Jesus' name, Amen.",
    am: 'አባት ሆይ፥ በማኅበረሰባችን ያሉትን ወጣቶችና ተማሪዎች ባርክ። ለመማር ንጹሕ አእምሮን፥ ለመቆም የጸና እምነትን፥ አብረው የሚሄዱ መልካም ወዳጆችንም ስጣቸው። ወደ አንተም አቅርባቸው። በኢየሱስ ስም፥ አሜን።',
  },
  {
    titleEn: 'Rest', titleAm: 'ዕረፍት',
    en: 'Lord Jesus, You invite the weary to come to You for rest. I bring You my burdens today. Give rest to my body, quiet to my mind, and refreshment to my soul. In Your name, Amen.',
    am: 'ጌታ ኢየሱስ ሆይ፥ የደከሙትን ወደ አንተ መጥተው እንዲያርፉ ትጠራለህ። ዛሬ ሸክሜን ወደ አንተ አመጣለሁ። ለሥጋዬ ዕረፍትን፥ ለአእምሮዬ ጸጥታን፥ ለነፍሴም መታደስን ስጥ። በስምህ፥ አሜን።',
  },
  {
    titleEn: 'Generosity', titleAm: 'ልግስና',
    en: "Giving God, everything I have comes from You. Open my eyes to the needs around me and make me generous with my time, my resources, and my kindness. In Jesus' name, Amen.",
    am: 'ሰጪ አምላክ ሆይ፥ ያለኝ ሁሉ ከአንተ ነው። በዙሪያዬ ያለውን ችግር እንዳይ ዓይኖቼን ክፈት፤ በጊዜዬ፥ በሀብቴና በደግነቴ ለጋስ አድርገኝ። በኢየሱስ ስም፥ አሜን።',
  },
  {
    titleEn: 'Those Who Don’t Yet Know You', titleAm: 'ለሌሎች መዳን',
    en: "Lord, You are not willing that any should perish. I pray for friends and neighbors who do not yet know You. Open their hearts to Your love, and give me boldness to share my faith gently. In Jesus' name, Amen.",
    am: 'ጌታ ሆይ፥ ማንም እንዲጠፋ አትወድድም። እስካሁን አንተን ስለማያውቁ ወዳጆቼና ጎረቤቶቼ እጸልያለሁ። ልባቸውን ለፍቅርህ ክፈት፤ እምነቴንም በየዋህነት እንዳካፍል ድፍረትን ስጠኝ። በኢየሱስ ስም፥ አሜን።',
  },
  {
    titleEn: 'Your Word', titleAm: 'ቃልህ',
    en: "Lord, as I read Your word today, open my eyes to see wonderful things in it. Plant it deep in my heart so that it shapes how I think and how I live. In Jesus' name, Amen.",
    am: 'ጌታ ሆይ፥ ዛሬ ቃልህን ሳነብ ድንቅ ነገርን እንዳይ ዓይኖቼን ክፈት። አስተሳሰቤንና አኗኗሬን እንዲቀርጽ በልቤ ውስጥ በጥልቅ ትከለው። በኢየሱስ ስም፥ አሜን።',
  },
  {
    titleEn: 'Faithfulness', titleAm: 'ታማኝነት',
    en: "Faithful God, You have been with me in every season. Looking back, I see Your hand; looking ahead, I trust Your promise. Keep me faithful to You to the end. In Jesus' name, Amen.",
    am: 'የታመንህ አምላክ ሆይ፥ በየወቅቱ ሁሉ ከእኔ ጋር ነበርህ። ወደ ኋላ ስመለከት እጅህን አያለሁ፤ ወደ ፊት ስመለከት በተስፋ ቃልህ እታመናለሁ። እስከ መጨረሻው ለአንተ የታመንሁ አድርገኝ። በኢየሱስ ስም፥ አሜን።',
  },
];

export function getPrayerForDate(date: Date = new Date()): DailyPrayer {
  const epoch = Date.UTC(2026, 0, 1);
  const daysSinceEpoch = Math.floor((Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()) - epoch) / 86_400_000);
  const n = DAILY_PRAYER_POOL.length;
  return DAILY_PRAYER_POOL[((daysSinceEpoch % n) + n) % n];
}
