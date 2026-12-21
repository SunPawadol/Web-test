/**
 * Default seed data for ZubaruZBRShop (Thai Game Account Store)
 */

window.DEFAULT_SHOP_DATA = {
  settings: {
    shopName: "ZubaruZBRShop",
    tagline: "ร้านขายไอดีเกมแท้ 100% ส่งไว ออโต้ 24 ชม.",
    announcement:
      "ยินดีต้อนรับสู่ ZubaruZBRShop! เติมเงินผ่าน PromptPay QR ฟรีค่าธรรมเนียม ซื้อไอดีรับรหัสทันที 24 ชม. มีรับประกันทุกไอดี",
    promptpayId: "0812345678",
    promptpayName: "ชื่อบัญชีร้าน ZubaruZBRShop (แก้ไขได้ที่หน้าแอดมิน)",
    discordUrl: "https://discord.gg/zubaruzbrshop",
    facebookUrl: "https://facebook.com",
    lineId: "@zubaruzbrshop",
  },

  categories: [
    {
      id: "roblox",
      name: "Roblox",
      shortName: "Roblox",
      badge: "ยอดนิยม",
      gradient: "linear-gradient(135deg, #ef4444 0%, #991b1b 100%)",
      icon: "🎮",
    },
    {
      id: "valorant",
      name: "Valorant",
      shortName: "Valorant",
      badge: "แรงค์พร้อมลุย",
      gradient: "linear-gradient(135deg, #ff4655 0%, #1f2937 100%)",
      icon: "🎯",
    },
    {
      id: "rov",
      name: "RoV (Arena of Valor)",
      shortName: "RoV",
      badge: "สกินแรร์",
      gradient: "linear-gradient(135deg, #f59e0b 0%, #78350f 100%)",
      icon: "⚔️",
    },
    {
      id: "genshin",
      name: "Genshin Impact",
      shortName: "Genshin",
      badge: "ไอดีรีโรล/เทพ",
      gradient: "linear-gradient(135deg, #3b82f6 0%, #4c1d95 100%)",
      icon: "✨",
    },
    {
      id: "freefire",
      name: "Free Fire",
      shortName: "Free Fire",
      badge: "ราคาคุ้ม",
      gradient: "linear-gradient(135deg, #f97316 0%, #7c2d12 100%)",
      icon: "🔥",
    },
    {
      id: "steam",
      name: "Steam / เกม PC",
      shortName: "Steam",
      badge: "เกมแท้",
      gradient: "linear-gradient(135deg, #06b6d4 0%, #1e3a8a 100%)",
      icon: "💻",
    },
  ],

  products: [
    {
      id: "prod-roblox-bf-max",
      categoryId: "roblox",
      title: "ไอดี Blox Fruits เวลตัน 2550+ หมัด Godhuman + ดาบคู่ CDK",
      price: 149,
      originalPrice: 220,
      badge: "ขายดี",
      imageUrl: "",
      highlights: [
        "เลเวลตัน 2550+ พร้อมลุยโลก 3",
        "หมัด Godhuman + ดาบคู่ Cursed Dual Katana",
        "ไม่ติดเมล ไม่ติดเบอร์ เปลี่ยนรหัสได้ 100%",
      ],
      description:
        "ไอดีไก่ตัน Blox Fruits คุณภาพสูง สุ่มผลตื่น/เผ่า V3-V4 มีเงินเบรีและแฟรกเมนต์พร้อมเล่น สะอาด ปลอดภัย ไม่ผูกอีเมล สามารถเปลี่ยนรหัสผ่านและผูกเมลของลูกค้าเองได้ทันที",
    },
    {
      id: "prod-roblox-kitsune",
      categoryId: "roblox",
      title: "ไอดี Blox Fruits การันตีผล Kitsune / Leopard ในคลัง",
      price: 259,
      originalPrice: 350,
      badge: "แรร์",
      imageUrl: "",
      highlights: [
        "การันตีผล Kitsune หรือ Leopard ถาวร/ในคลัง",
        "เลเวลตัน 2550+ มี Soul Guitar",
        "รับประกันเปลี่ยนให้หากเข้าไม่ได้",
      ],
      description:
        "เหมาะสำหรับสายฟาร์มและ PvP การันตีผลปีศาจระดับ Mythical ในตัว พร้อมของแรร์ครบชุด ตรวจสอบก่อนส่งทุกไอดี",
    },
    {
      id: "prod-valorant-ranked",
      categoryId: "valorant",
      title: "ไอดี Valorant พร้อมลงแรงค์ (Lv.20+) เซิร์ฟ AP / ไทย",
      price: 129,
      originalPrice: 180,
      badge: "พร้อมส่ง",
      imageUrl: "",
      highlights: [
        "เลเวล 20+ ปลดล็อกโหมด Competitive แล้ว",
        "เซิร์ฟเอเชียแปซิฟิก (AP) ปิงไทยลื่นๆ",
        "เปลี่ยนอีเมลและรหัสผ่านได้เต็มสิทธิ์ (Full Access)",
      ],
      description:
        "ไอดี Valorant สะอาด ไม่เคยใช้โปรแกรมช่วยเล่น ไม่เคยโดนแบน พร้อมลงแรงค์ทันที เหมาะสำหรับทำไอดีรองหรือเริ่มใหม่",
    },
    {
      id: "prod-valorant-skin",
      categoryId: "valorant",
      title: "ไอดี Valorant สกิน Vandal/Phantom 3-5 สกิน + มีด 1 เล่ม",
      price: 490,
      originalPrice: 690,
      badge: "คุ้มมาก",
      imageUrl: "",
      highlights: [
        "มีสกินปืนหลัก Vandal / Phantom ระดับ Premium",
        "มีสกินมีดอย่างน้อย 1 เล่ม",
        "Full Access เปลี่ยนเมลได้ 100%",
      ],
      description:
        "ไอดีสายแฟชั่นพร้อมสกินยอดฮิต (เช่น Reaver, Prime, Kuronami, RGX) คัดเฉพาะไอดีปลอดภัย เปลี่ยนเมลได้ครบ",
    },
    {
      id: "prod-rov-starter",
      categoryId: "rov",
      title: "ไอดี RoV ฮีโร่ 60+ ตัว สกิน 40+ รูนครบทุกสาย",
      price: 199,
      originalPrice: 299,
      badge: "ยอดนิยม",
      imageUrl: "",
      highlights: [
        "ฮีโร่ 60+ ตัว เมต้าครบ",
        "รูน Lv.3 ครบทุกสาย กายภาพ/เวท/แทงค์",
        "รหัส Garena สะอาด เปลี่ยนรหัสได้ทันที",
      ],
      description:
        "ไอดี RoV พร้อมไต่แรงค์ Commander / Conqueror ทันที ไม่ต้องเสียเวลาฟาร์มรูน มีสกินสวยๆ ติดไอดีหลายตัว",
    },
    {
      id: "prod-genshin-reroll",
      categoryId: "genshin",
      title: "ไอดี Genshin Impact รีโรล AR10 การันตี 5 ดาว + โรล 40,000+ Primogems",
      price: 179,
      originalPrice: 250,
      badge: "สุดคุ้ม",
      imageUrl: "",
      highlights: [
        "เซิร์ฟ Asia (เอเชีย) เล่นได้ทุกแพลตฟอร์ม",
        "Primogems + Intertwined Fate พร้อมเปิดตู้ที่ชอบ",
        "ยังไม่ผูกเมล/เบอร์ ตั้งวันเกิดเองได้",
      ],
      description:
        "ไอดีดองเพชรเซิร์ฟ Asia สะอาด ปลอดภัย ไม่ติด Deadlink เหมาะสำหรับคนที่อยากเปิดตู้ตัวละคร 5 ดาวที่ชอบแบบจุใจ",
    },
    {
      id: "prod-freefire-pro",
      categoryId: "freefire",
      title: "ไอดี Free Fire สกินปืน Evo + ชุดแฟชั่นแรร์ แรงค์ Heroic",
      price: 229,
      originalPrice: 320,
      badge: "แนะนำ",
      imageUrl: "",
      highlights: [
        "มีสกินปืน Evo และชุดแฟชั่นสายโหด",
        "เปลี่ยนรหัสผ่านได้ ปลอดภัย 100%",
        "รับประกันหลังการขาย 7 วัน",
      ],
      description:
        "ไอดี Free Fire พร้อมลุยแรงค์ ของแต่งตัวครบ เล่นลื่นทั้งมือถือและ PC",
    },
    {
      id: "prod-steam-gta5",
      categoryId: "steam",
      title: "ไอดี Steam เกม GTA V Premium Edition (Online + FiveM)",
      price: 299,
      originalPrice: 450,
      badge: "เล่น FiveM ได้",
      imageUrl: "",
      highlights: [
        "ตัวเกมแท้ 100% เล่น GTA Online และ FiveM ได้",
        "เปลี่ยนอีเมลและรหัสผ่าน Steam ได้เต็มสิทธิ์",
        "ได้รับข้อมูล Steam + Rockstar ครบชุด",
      ],
      description:
        "ไอดี Steam มือหนึ่งพร้อมเกม Grand Theft Auto V แท้ เข้าเซิร์ฟ FiveM ไทยได้ทันที ไม่ติดแบน",
    },
  ],

  stockItems: [
    {
      id: "stk-1",
      productId: "prod-roblox-bf-max",
      credentials: "ID: zbr_bf_max01 | Pass: Zbr#88412 | หมายเหตุ: ไม่ติดเมล เปลี่ยนรหัสได้เลย",
      status: "available",
      orderId: null,
    },
    {
      id: "stk-2",
      productId: "prod-roblox-bf-max",
      credentials: "ID: zbr_bf_max02 | Pass: Zbr#99301 | หมายเหตุ: ไม่ติดเมล มี Godhuman+CDK",
      status: "available",
      orderId: null,
    },
    {
      id: "stk-3",
      productId: "prod-roblox-kitsune",
      credentials: "ID: zbr_kit_01 | Pass: Kitsune#2026 | หมายเหตุ: มีผล Kitsune ในคลัง",
      status: "available",
      orderId: null,
    },
    {
      id: "stk-4",
      productId: "prod-valorant-ranked",
      credentials: "Riot ID: zbrval01 | Pass: ValAP#7712 | Email: zbrval01@mail.example (เปลี่ยนได้)",
      status: "available",
      orderId: null,
    },
    {
      id: "stk-5",
      productId: "prod-valorant-skin",
      credentials: "Riot ID: zbrskin99 | Pass: Reaver#5510 | สกิน: Reaver Vandal + Prime Karambit",
      status: "available",
      orderId: null,
    },
    {
      id: "stk-6",
      productId: "prod-rov-starter",
      credentials: "Garena ID: zbr_rov88 | Pass: RovPro#4421 | ไม่ผูกเบอร์ เปลี่ยนรหัสได้",
      status: "available",
      orderId: null,
    },
    {
      id: "stk-7",
      productId: "prod-genshin-reroll",
      credentials: "HoYoverse: zbr_gi01 | Pass: Primo#40000 | Server: Asia (AR10)",
      status: "available",
      orderId: null,
    },
    {
      id: "stk-8",
      productId: "prod-freefire-pro",
      credentials: "ID: zbr_ff_evo01 | Pass: FF#88190 | ผูก Garena เปลี่ยนรหัสได้ทันที",
      status: "available",
      orderId: null,
    },
    {
      id: "stk-9",
      productId: "prod-steam-gta5",
      credentials: "Steam: zbr_gta01 | Pass: GtaFiveM#901 | Mail: zbr_gta01@mail.example",
      status: "available",
      orderId: null,
    },
  ],

  users: [
    {
      id: "user-admin",
      username: "admin",
      password: "admin1234",
      role: "admin",
      balance: 9999,
      createdAt: "2026-12-01T00:00:00.000Z",
    },
    {
      id: "user-demo",
      username: "demo",
      password: "1234",
      role: "customer",
      balance: 500,
      createdAt: "2026-12-01T00:00:00.000Z",
    },
  ],

  orders: [],
  topups: [],
};
