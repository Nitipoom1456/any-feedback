import type { SiteConfig } from './types'

export const defaults: SiteConfig = {
  "settings": {
    "site_title": "Anytime Feedback",
    "greeting_th": "สวัสดี~ ภูมิเองนะ อยากรู้ว่าทำงานด้วยกันแล้วรู้สึกยังไง ชม ติ หรือแค่อยากทักก็ได้ ไม่ต้องบอกชื่อก็ได้นะ 💌",
    "greeting_en": "Hi~ it's Poom! I'd love to know how working together feels. Praise, critique, or just a hello — no name needed 💌",
    "thanks_th": "ได้รับจดหมายแล้ว ขอบคุณมากนะ 💛 ภูมิจะอ่านทุกฉบับเลย",
    "thanks_en": "Letter received — thank you so much 💛 I read every single one."
  },
  "questions": [
    {
      "id": "q01",
      "th": "ตอนทำงานด้วยกัน มีอะไรที่ภูมิทำแล้วช่วยให้งานคุณง่ายขึ้นบ้าง",
      "en": "What's something I do that makes your work easier?"
    },
    {
      "id": "q02",
      "th": "มีอะไรที่อยากให้ภูมิหยุดทำ หรือทำให้น้อยลง",
      "en": "What would you like me to stop doing, or do less?"
    },
    {
      "id": "q03",
      "th": "มีอะไรที่อยากให้ภูมิเริ่มทำ",
      "en": "What's something you'd like me to start doing?"
    },
    {
      "id": "q04",
      "th": "การสื่อสารของภูมิเป็นยังไงบ้าง ชัดเจนพอไหม",
      "en": "How clear is my communication?"
    },
    {
      "id": "q05",
      "th": "ถ้าต้องอธิบายสไตล์การทำงานของภูมิให้เพื่อนใหม่ในทีมฟัง จะบอกว่ายังไง",
      "en": "How would you describe my working style to a new teammate?"
    },
    {
      "id": "q06",
      "th": "ช่วงไหนที่ทำงานกับภูมิแล้วรู้สึกดีที่สุด",
      "en": "When did working with me feel best?"
    },
    {
      "id": "q07",
      "th": "ช่วงไหนที่ทำงานกับภูมิแล้วรู้สึกติดขัดหรืออึดอัด",
      "en": "When did working with me feel stuck or frustrating?"
    },
    {
      "id": "q08",
      "th": "code review หรือ feedback ทางเทคนิคของภูมิช่วยคุณได้แค่ไหน",
      "en": "How helpful are my code reviews or technical feedback?"
    },
    {
      "id": "q09",
      "th": "ภูมิรับฟังความเห็นที่ต่างออกไปได้ดีแค่ไหน",
      "en": "How well do I listen to opinions that differ from mine?"
    },
    {
      "id": "q10",
      "th": "ถ้าปีนี้ภูมิพัฒนาได้แค่เรื่องเดียว ควรเป็นเรื่องอะไร",
      "en": "If I could improve just one thing this year, what should it be?"
    },
    {
      "id": "q11",
      "th": "จุดแข็งอะไรของภูมิที่คิดว่าควรใช้ให้มากขึ้น",
      "en": "Which of my strengths should I use more?"
    },
    {
      "id": "q12",
      "th": "ภูมิแบ่งปันความรู้หรือช่วยเหลือทีมมากพอไหม",
      "en": "Do I share knowledge and help the team enough?"
    },
    {
      "id": "q13",
      "th": "เวลามีปัญหาหรือ incident ภูมิรับมือเป็นยังไงในสายตาคุณ",
      "en": "How do I handle problems or incidents, from your view?"
    },
    {
      "id": "q14",
      "th": "การวางแผนและการประเมินเวลางานของภูมิเป็นยังไงบ้าง",
      "en": "How are my planning and time estimates?"
    },
    {
      "id": "q15",
      "th": "มีอะไรที่อยากบอกภูมิมานานแต่ยังไม่มีโอกาส",
      "en": "Anything you've wanted to tell me but haven't had the chance?"
    }
  ],
  "prompts": [
    {
      "th": "จริงๆ อยากบอกว่า…",
      "en": "Honestly, I wanted to say…"
    },
    {
      "th": "ขอบคุณที่ตอนนั้น…",
      "en": "Thank you for that time when…"
    },
    {
      "th": "อยากให้ลองเปลี่ยน…",
      "en": "Maybe try changing…"
    },
    {
      "th": "ชอบตอนที่ภูมิ…",
      "en": "I liked it when you…"
    },
    {
      "th": "บางทีก็งงตอนที่…",
      "en": "Sometimes I get confused when…"
    },
    {
      "th": "ถ้าเป็นเรา เราจะ…",
      "en": "If I were you, I'd…"
    },
    {
      "th": "ทำงานด้วยแล้วรู้สึก…",
      "en": "Working with you feels…"
    },
    {
      "th": "เรื่องเล็กๆ ที่อยากบอกคือ…",
      "en": "A small thing I want to say is…"
    },
    {
      "th": "ประชุมรอบหน้าอยากให้…",
      "en": "Next meeting, I hope…"
    },
    {
      "th": "อยากชมเรื่อง…",
      "en": "I want to give a shout-out for…"
    },
    {
      "th": "ขอโทษนะ แต่ว่า…",
      "en": "Sorry, but…"
    },
    {
      "th": "ไม่รู้จะเริ่มยังไง แต่…",
      "en": "Not sure how to start, but…"
    },
    {
      "th": "อยากเห็นภูมิ…มากขึ้น",
      "en": "I'd love to see you… more"
    },
    {
      "th": "code ส่วนนั้นน่ะ…",
      "en": "About that code…"
    },
    {
      "th": "แค่อยากทักทายเฉยๆ 👋",
      "en": "Just wanted to say hi 👋"
    }
  ],
  "names": {
    "adjective": [
      {
        "th": "ใจดี",
        "en": "Kind"
      },
      {
        "th": "ขี้เซา",
        "en": "Sleepy"
      },
      {
        "th": "อารมณ์ดี",
        "en": "Cheerful"
      },
      {
        "th": "ขี้อาย",
        "en": "Shy"
      },
      {
        "th": "ตัวกลม",
        "en": "Round"
      },
      {
        "th": "แอบซน",
        "en": "Cheeky"
      },
      {
        "th": "ใจเย็น",
        "en": "Chill"
      },
      {
        "th": "ขยัน",
        "en": "Busy"
      },
      {
        "th": "ช่างฝัน",
        "en": "Dreamy"
      },
      {
        "th": "ขี้หิว",
        "en": "Hungry"
      },
      {
        "th": "ร่าเริง",
        "en": "Bubbly"
      },
      {
        "th": "ขี้เล่น",
        "en": "Playful"
      }
    ],
    "animal": [
      {
        "th": "นาก",
        "en": "Otter",
        "emoji": "🦦"
      },
      {
        "th": "แมวน้ำ",
        "en": "Seal",
        "emoji": "🦭"
      },
      {
        "th": "แมว",
        "en": "Kitty",
        "emoji": "🐱"
      },
      {
        "th": "เพนกวิน",
        "en": "Penguin",
        "emoji": "🐧"
      },
      {
        "th": "กระต่าย",
        "en": "Bunny",
        "emoji": "🐰"
      },
      {
        "th": "แฮมสเตอร์",
        "en": "Hamster",
        "emoji": "🐹"
      },
      {
        "th": "แพนด้า",
        "en": "Panda",
        "emoji": "🐼"
      },
      {
        "th": "จิ้งจอก",
        "en": "Fox",
        "emoji": "🦊"
      },
      {
        "th": "ลูกเจี๊ยบ",
        "en": "Chick",
        "emoji": "🐥"
      },
      {
        "th": "เต่า",
        "en": "Turtle",
        "emoji": "🐢"
      },
      {
        "th": "โคอาล่า",
        "en": "Koala",
        "emoji": "🐨"
      },
      {
        "th": "หมูน้อย",
        "en": "Piglet",
        "emoji": "🐷"
      }
    ],
    "dessert": [
      {
        "th": "คัพเค้ก",
        "en": "Cupcake",
        "emoji": "🧁"
      },
      {
        "th": "โดนัท",
        "en": "Donut",
        "emoji": "🍩"
      },
      {
        "th": "คุกกี้",
        "en": "Cookie",
        "emoji": "🍪"
      },
      {
        "th": "พุดดิ้ง",
        "en": "Pudding",
        "emoji": "🍮"
      },
      {
        "th": "ไอติม",
        "en": "Ice Cream",
        "emoji": "🍦"
      },
      {
        "th": "ช็อกโกแลต",
        "en": "Chocolate",
        "emoji": "🍫"
      },
      {
        "th": "แพนเค้ก",
        "en": "Pancake",
        "emoji": "🥞"
      },
      {
        "th": "ดังโงะ",
        "en": "Dango",
        "emoji": "🍡"
      },
      {
        "th": "ชานมไข่มุก",
        "en": "Boba",
        "emoji": "🧋"
      },
      {
        "th": "มาการอง",
        "en": "Macaron",
        "emoji": "🍬"
      },
      {
        "th": "ทาร์ต",
        "en": "Tart",
        "emoji": "🥧"
      },
      {
        "th": "ขนมปัง",
        "en": "Bun",
        "emoji": "🍞"
      }
    ]
  }
}
