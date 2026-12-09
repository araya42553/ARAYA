import { Product } from '../types/store';

export const SHIPPING_FEE = 40;
export const FREE_SHIPPING_MIN_BARS = 5;
export const ADMIN_PIN = '110353';

export const PRODUCT_CATEGORIES = [
  'ทั้งหมด',
  'ลดสิวและจุดด่างดำ',
  'ผลัดเซลล์ผิวและสครับ',
  'ผิวกระจ่างใสและชุ่มชื้น',
  'ปลอบประโลมผิวแพ้ง่าย',
] as const;

export const DEFAULT_PRODUCTS: Product[] = [
  {
    id: 'araya-tamarind',
    name: 'สบู่สครับมะขามแท้ ARAYA',
    englishName: 'Tamarind Herbal Scrub Soap',
    category: 'ลดสิวและจุดด่างดำ',
    price: 49,
    weight: '80 กรัม',
    image: '/assets/aistudio/ARAYA_Tamarind_Scrub_Soap_Advertisement_7f33b8bc.png',
    description:
      'ผสานเนื้อมะขามเปียกแท้เข้มข้นและกรด AHA จากธรรมชาติ ช่วยลดเลือนรอยสิว จุดด่างดำ และผิวหมองคล้ำ ให้ผิวดูกระจ่างใสสม่ำเสมออย่างอ่อนโยน',
    ingredients: [
      'เนื้อมะขามเปียกสกัดธรรมชาติ',
      'น้ำผึ้งป่าแท้',
      'น้ำมันมะพร้าวสกัดเย็น',
      'วิตามินอีจากธรรมชาติ',
    ],
    benefits: [
      'ช่วยลดเลือนรอยดำจากสิวและผิวหมองคล้ำตามข้อพับ',
      'ผลัดเซลล์ผิวเสื่อมสภาพอย่างอ่อนโยนด้วย AHA ธรรมชาติ',
      'ฟองนุ่มละเอียด ไม่ทำให้ผิวแห้งตึงหลังอาบน้ำ',
    ],
    inStock: true,
  },
  {
    id: 'araya-coffee',
    name: 'สบู่สครับกาแฟอาราบิก้า ARAYA',
    englishName: 'Arabica Coffee Scrub Soap',
    category: 'ผลัดเซลล์ผิวและสครับ',
    price: 49,
    weight: '80 กรัม',
    image: '/assets/aistudio/ARAYA_Coffee_Scrub_Soap_Advertisement_a2cb1b0d.png',
    description:
      'กากกาแฟอาราบิก้าบดละเอียดพิเศษ ช่วยขัดผิวอย่างนุ่มนวลไม่บาดผิว กระตุ้นการไหลเวียน ลดผิวเปลือกส้ม และเผยผิวเนียนนุ่มน่าสัมผัส',
    ingredients: [
      'เมล็ดกาแฟอาราบิก้าคั่วบดละเอียด',
      'น้ำมันรำข้าวบริสุทธิ์',
      'สารสกัดขมิ้นชัน',
      'กลีเซอรีนจากพืช',
    ],
    benefits: [
      'ขจัดสิ่งสกปรกอุดตันและเซลล์ผิวที่ตายแล้วอย่างหมดจด',
      'ช่วยลดความหยาบกร้านบริเวณข้อศอก หัวเข่า และแผ่นหลัง',
      'กลิ่นหอมกาแฟคั่วช่วยให้รู้สึกผ่อนคลายระหว่างอาบน้ำ',
    ],
    inStock: true,
  },
  {
    id: 'araya-rice',
    name: 'สบู่นมข้าวหอมมะลิบริสุทธิ์ ARAYA',
    englishName: 'Jasmine Rice Milk Herbal Soap',
    category: 'ผิวกระจ่างใสและชุ่มชื้น',
    price: 49,
    weight: '80 กรัม',
    image: '/assets/aistudio/ARAYA_soap_rice_9112df08.webp',
    description:
      'อุดมด้วยสารสกัดน้ำนมข้าวหอมมะลิและจมูกข้าว ช่วยเติมความชุ่มชื้นล้ำลึก บำรุงผิวให้เนียนละเอียด แลดูกระจ่างใสสุขภาพดีเป็นธรรมชาติ',
    ingredients: [
      'น้ำนมข้าวหอมมะลิไทยแท้',
      'น้ำมันจมูกข้าวธรรมชาติ',
      'วิตามินบี 3 (Niacinamide)',
      'เชียร์บัตเตอร์',
    ],
    benefits: [
      'บำรุงผิวแห้งกร้านให้นุ่มเด้ง ชุ่มชื้นตลอดวัน',
      'ปรับโทนสีผิวให้ดูสว่างกระจ่างใสอย่างเป็นธรรมชาติ',
      'อ่อนโยน ใช้ได้ทั้งผิวหน้าและผิวกายทุกวัน',
    ],
    inStock: true,
  },
  {
    id: 'araya-tomato',
    name: 'สบู่สมุนไพรมะเขือเทศสด ARAYA',
    englishName: 'Fresh Tomato Lycopene Soap',
    category: 'ปลอบประโลมผิวแพ้ง่าย',
    price: 49,
    weight: '80 กรัม',
    image: '/assets/aistudio/ARAYA_soap_tomato_43dd5592.webp',
    description:
      'สารสกัดมะเขือเทศสดอุดมด้วยไลโคปีนและวิตามินซี ช่วยปลอบประโลมผิวที่ไวต่อแสงแดด ลดความมันส่วนเกิน และช่วยให้ผิวดูอมชมพูสุขภาพดี',
    ingredients: [
      'สารสกัดมะเขือเทศสด (Lycopene)',
      'ว่านหางจระเข้ออร์แกนิก',
      'คอลลาเจนจากพืช',
      'วิตามินซีเข้มข้น',
    ],
    benefits: [
      'ฟื้นบำรุงผิวคล้ำเสียจากแสงแดดให้กลับมาสดใส',
      'ปลอบประโลมผิวบอบบางแพ้ง่าย ลดการระคายเคือง',
      'ช่วยให้รูขุมขนแลดูกระชับ ผิวแลดูเรียบเนียนอมชมพู',
    ],
    inStock: true,
  },
];

export const HERO_BANNER_IMAGE =
  '/assets/aistudio/ARAYA_Botanical_Soap_Collection_816ac113.png';

export const STORY_BANNER_IMAGE =
  '/assets/aistudio/Araya_Pink_Spa_Beauty_Banner_235630fd.png';
