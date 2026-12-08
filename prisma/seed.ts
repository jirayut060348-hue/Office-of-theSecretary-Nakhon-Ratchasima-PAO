import { PrismaClient, Role } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

// รหัสผ่านบัญชีตัวอย่าง: อ่านจาก env ก่อน ถ้าเป็น production ต้องตั้งค่าเอง (ห้ามใช้ค่าเริ่มต้น)
function seedPassword(envName: string, devDefault: string): string {
  const value = process.env[envName];
  if (value) return value;
  if (process.env.NODE_ENV === "production") {
    throw new Error(`ต้องตั้งค่า ${envName} ก่อน seed บน production (ห้ามใช้รหัสผ่านตัวอย่าง)`);
  }
  return devDefault;
}

async function main() {
  // seed นี้ "ลบ" ข่าว/กิจกรรม/เมนู/เอกสาร/บุคลากร/E-Service/ป๊อปอัพ เดิมทั้งหมด แล้วใส่ข้อมูลตัวอย่างแทน
  if (process.env.NODE_ENV === "production" && process.env.ALLOW_PROD_SEED !== "yes") {
    throw new Error("ห้ามรัน seed บน production: จะลบข้อมูลจริง (ตรวจเนื้อหาใน seed ก่อน แล้วตั้ง ALLOW_PROD_SEED=yes ถ้าแน่ใจ)");
  }

  console.log("🌱 เริ่ม seed ข้อมูล...");

  // ---- ผู้ดูแลระบบ ----
  const passwordHash = await bcrypt.hash(seedPassword("SEED_ADMIN_PASSWORD", "admin1234"), 10);
  await prisma.user.upsert({
    where: { email: "admin@sp.koratpao.local" },
    update: {},
    create: {
      username: "admin",
      email: "admin@sp.koratpao.local",
      name: "ผู้ดูแลระบบ",
      passwordHash,
      role: Role.ADMIN,
    },
  });
  console.log("  ✔ ผู้ดูแล: admin (หรือ admin@sp.koratpao.local) — รหัสผ่านจาก SEED_ADMIN_PASSWORD (dev: admin1234)");

  // ---- สมาชิกตัวอย่าง (EDITOR = เจ้าหน้าที่) ----
  const memberHash = await bcrypt.hash(seedPassword("SEED_MEMBER_PASSWORD", "member1234"), 10);
  await prisma.user.upsert({
    where: { email: "member@sp.koratpao.local" },
    update: {},
    create: {
      username: "member",
      email: "member@sp.koratpao.local",
      name: "เจ้าหน้าที่ตัวอย่าง",
      passwordHash: memberHash,
      role: Role.EDITOR,
    },
  });
  console.log("  ✔ สมาชิก: member@sp.koratpao.local — รหัสผ่านจาก SEED_MEMBER_PASSWORD (dev: member1234)");

  // ---- ตั้งค่าเว็บ (singleton) ----
  const existingSetting = await prisma.siteSetting.findFirst();
  if (!existingSetting) {
    await prisma.siteSetting.create({
      data: {
        siteName: "สำนักปลัดองค์การบริหารส่วนจังหวัดนครราชสีมา",
        siteNameEn: "Office of the Secretary, Nakhon Ratchasima PAO",
        description:
          "เว็บไซต์สำนักปลัดองค์การบริหารส่วนจังหวัดนครราชสีมา (จำลองเพื่อการเรียนรู้)",
        theme: "orange",
        primaryColor: "#e06c12",        address: "ถนนกำแหงสงคราม ตำบลในเมือง อำเภอเมือง จังหวัดนครราชสีมา 30000",
        phone: "044-000-000",
        email: "contact@sp.koratpao.local",
        facebookUrl: "https://www.facebook.com/",
        mapEmbedUrl:
          "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d15443.02!2d102.097112!3d14.972201!3m2!1i1024!2i768!4f13.1!5e0!3m2!1sth!2sth!4v1700000000000",
      },
    });
  }

  // ---- เมนูนำทาง ----
  const menus = [
    { label: "หน้าแรก", labelEn: "Home", url: "/" },
    { label: "ข่าวประชาสัมพันธ์", labelEn: "News", url: "/news" },
    { label: "ทำเนียบบุคลากร", labelEn: "Personnel", url: "/personnel" },
    { label: "กิจกรรม", labelEn: "Activities", url: "/activities" },
    { label: "เอกสารดาวน์โหลด", labelEn: "Documents", url: "/documents" },
    { label: "E-Service", labelEn: "E-Service", url: "/eservice" },
    { label: "ติดต่อเรา", labelEn: "Contact", url: "/#contact" },
  ];
  await prisma.menuItem.deleteMany();
  for (let i = 0; i < menus.length; i++) {
    await prisma.menuItem.create({ data: { ...menus[i], sortOrder: i } });
  }

  // ---- ข่าวประชาสัมพันธ์ ----
  await prisma.news.deleteMany();
  const newsData = [
    {
      title: "ผลการเลือกตั้ง ส.อบจ. อ.ด่านขุนทด เขต 2 (อย่างไม่เป็นทางการ)",
      titleEn: "Local election results, Dan Khun Thot District Zone 2 (unofficial)",
      content:
        "สำนักปลัดองค์การบริหารส่วนจังหวัดนครราชสีมา รายงานผลการเลือกตั้งสมาชิกสภาองค์การบริหารส่วนจังหวัด แทนตำแหน่งที่ว่าง อย่างไม่เป็นทางการ",
    },
    {
      title: "ประชุมคณะกรรมการติดตามและประเมินผลแผนพัฒนา อบจ.",
      titleEn: "Development plan monitoring & evaluation committee meeting",
      content:
        "เพื่อขับเคลื่อนงานด้านแผนพัฒนาท้องถิ่น ณ ห้องประชุมสำนักปลัดองค์การบริหารส่วนจังหวัดนครราชสีมา",
    },
    {
      title: "ประชาสัมพันธ์การป้องกันและบรรเทาสาธารณภัยในพื้นที่",
      titleEn: "Public announcement on disaster prevention and mitigation",
      content:
        "ฝ่ายป้องกันและบรรเทาสาธารณภัย ขอเชิญชวนประชาชนเตรียมความพร้อมรับมือสถานการณ์ภัยในช่วงฤดูหนาว",
    },
  ];
  for (let i = 0; i < newsData.length; i++) {
    await prisma.news.create({ data: { ...newsData[i], sortOrder: i } });
  }

  // ---- กิจกรรม ----
  await prisma.activity.deleteMany();
  const activityData = [
    {
      title: "ฝ่ายส่งเสริมการท่องเที่ยว ร่วมประชุมพัฒนาเศรษฐกิจสร้างสรรค์ “ย่านจอมพล”",
      titleEn: "Tourism promotion division joins the Yan Chomphon meeting",
      description:
        "วันอังคารที่ 13 มกราคม 2569 นายก อบจ.นครราชสีมา มอบหมายให้ฝ่ายส่งเสริมการท่องเที่ยว ร่วมประชุมคณะดำเนินการจัดงานพัฒนาเศรษฐกิจสร้างสรรค์ “ย่านจอมพล” ครั้งที่ 1/2569 เพื่อวางแผนและกำหนดแนวทางการดำเนินงาน",
      location: "สำนักงานวัฒนธรรมจังหวัดนครราชสีมา",
      gallery: [
        "/uploads/activities/sample-1.jpg",
        "/uploads/activities/sample-2.jpg",
      ],
    },
    {
      title: "ประชุมหัวหน้าส่วนราชการ ครั้งที่ 1/2569 ประจำเดือนมกราคม",
      titleEn: "Heads of government agencies meeting 1/2569",
      description:
        "ประชุมหัวหน้าส่วนราชการ เพื่อมอบนโยบายในการปฏิบัติงานและติดตามผลการดำเนินงานประจำเดือน",
      location: "ลานย่าโม",
      gallery: [],
    },
  ];
  for (let i = 0; i < activityData.length; i++) {
    const { gallery, ...fields } = activityData[i];
    await prisma.activity.create({
      data: {
        ...fields,
        imageUrl: gallery[0] ?? null,
        eventDate: new Date(),
        sortOrder: i,
        images: {
          create: gallery.map((url, idx) => ({ imageUrl: url, sortOrder: idx })),
        },
      },
    });
  }

  // ---- ระบบสารสนเทศ Online ----
  await prisma.onlineSystem.deleteMany();
  const systems = [
    { name: "ระบบกล้อง CCTV อบจ.นครราชสีมา", nameEn: "CCTV System", systemUrl: "#" },
    { name: "ระบบสารบรรณอิเล็กทรอนิกส์", nameEn: "E-Document System", systemUrl: "#" },
    { name: "ระบบร้องเรียนร้องทุกข์ออนไลน์", nameEn: "Online Complaint System", systemUrl: "#" },
    { name: "ระบบจองห้องประชุม", nameEn: "Meeting Room Booking", systemUrl: "#" },
  ];
  for (let i = 0; i < systems.length; i++) {
    await prisma.onlineSystem.create({ data: { ...systems[i], sortOrder: i } });
  }

  // ---- หน่วยงานที่เกี่ยวข้อง ----
  await prisma.agency.deleteMany();
  const agencies = [
    { name: "องค์การบริหารส่วนจังหวัดนครราชสีมา", websiteUrl: "https://www.koratpao.go.th/" },
    { name: "จังหวัดนครราชสีมา", websiteUrl: "https://www2.nakhonratchasima.go.th/" },
    { name: "เทศบาลนครนครราชสีมา", websiteUrl: "https://www.koratcity.go.th/" },
    { name: "กรมส่งเสริมการปกครองท้องถิ่น", websiteUrl: "https://www.dla.go.th/" },
  ];
  for (let i = 0; i < agencies.length; i++) {
    await prisma.agency.create({ data: { ...agencies[i], sortOrder: i } });
  }

  // ---- ทำเนียบบุคลากร ----
  await prisma.personnel.deleteMany();
  const personnel = [
    { name: "(ระบุชื่อ–สกุล)", position: "หัวหน้าสำนักปลัดองค์การบริหารส่วนจังหวัดนครราชสีมา", department: "ผู้บริหาร", isLead: true },
    { name: "(ระบุชื่อ–สกุล)", position: "หัวหน้าฝ่ายบริหารงานทั่วไป", department: "ฝ่ายบริหารงานทั่วไป" },
    { name: "(ระบุชื่อ–สกุล)", position: "นักจัดการงานทั่วไปชำนาญการ", department: "ฝ่ายบริหารงานทั่วไป" },
    { name: "(ระบุชื่อ–สกุล)", position: "เจ้าพนักงานธุรการชำนาญงาน", department: "ฝ่ายบริหารงานทั่วไป" },
    { name: "(ระบุชื่อ–สกุล)", position: "หัวหน้าฝ่ายการประชุม", department: "ฝ่ายการประชุม" },
    { name: "(ระบุชื่อ–สกุล)", position: "นักจัดการงานทั่วไปชำนาญการ", department: "ฝ่ายการประชุม" },
    { name: "(ระบุชื่อ–สกุล)", position: "หัวหน้าฝ่ายส่งเสริมการท่องเที่ยว", department: "ฝ่ายส่งเสริมการท่องเที่ยว" },
    { name: "(ระบุชื่อ–สกุล)", position: "นักวิชาการการท่องเที่ยวชำนาญการ", department: "ฝ่ายส่งเสริมการท่องเที่ยว" },
  ];
  for (let i = 0; i < personnel.length; i++) {
    await prisma.personnel.create({ data: { ...personnel[i], sortOrder: i } });
  }

  // ---- เอกสารดาวน์โหลด ----
  await prisma.document.deleteMany();
  const documents = [
    { title: "แผนพัฒนาท้องถิ่น (พ.ศ. 2566–2570)", category: "แผนงาน", fileType: "PDF", fileSize: "2.4 MB", fileUrl: "/uploads/documents/sample.pdf" },
    { title: "รายงานผลการปฏิบัติงานประจำปีงบประมาณ 2568", category: "รายงาน", fileType: "PDF", fileSize: "3.1 MB", fileUrl: "/uploads/documents/sample.pdf" },
    { title: "ประกาศประกวดราคาจัดซื้อครุภัณฑ์สำนักงาน", category: "จัดซื้อจัดจ้าง", fileType: "PDF", fileSize: "820 KB", fileUrl: "/uploads/documents/sample.pdf" },
    { title: "แบบฟอร์มคำร้องทั่วไป", category: "แบบฟอร์ม", fileType: "DOCX", fileSize: "45 KB", fileUrl: "/uploads/documents/sample.docx" },
    { title: "แบบฟอร์มขออนุมัติใช้ห้องประชุม", category: "แบบฟอร์ม", fileType: "XLSX", fileSize: "32 KB", fileUrl: "/uploads/documents/sample.xlsx" },
    { title: "คู่มือสำหรับประชาชน — การขอข้อมูลข่าวสารราชการ", category: "คู่มือ", fileType: "PDF", fileSize: "1.2 MB", fileUrl: "/uploads/documents/sample.pdf" },
    { title: "ข้อบัญญัติงบประมาณรายจ่ายประจำปี 2569", category: "ข้อบัญญัติ", fileType: "PDF", fileSize: "5.6 MB", fileUrl: "/uploads/documents/sample.pdf" },
  ];
  for (let i = 0; i < documents.length; i++) {
    await prisma.document.create({ data: { ...documents[i], sortOrder: i } });
  }

  // ---- E-Service บริการออนไลน์ ----
  await prisma.eService.deleteMany();
  const eservices = [
    { icon: "📢", title: "รับเรื่องร้องเรียน / ร้องทุกข์", description: "แจ้งเรื่องร้องเรียนการทุจริต หรือร้องทุกข์ปัญหาความเดือดร้อนออนไลน์", serviceUrl: "#" },
    { icon: "📄", title: "ขอข้อมูลข่าวสารราชการ", description: "ยื่นคำขอข้อมูลข่าวสารตาม พ.ร.บ.ข้อมูลข่าวสารของราชการ พ.ศ. 2540", serviceUrl: "#" },
    { icon: "🛠️", title: "แจ้งซ่อม / แจ้งเหตุสาธารณภัย", description: "แจ้งปัญหาสาธารณูปโภคหรือเหตุสาธารณภัยในพื้นที่รับผิดชอบ", serviceUrl: "#" },
    { icon: "🗓️", title: "จองห้องประชุม / จองคิว", description: "จองใช้ห้องประชุมของหน่วยงาน หรือจองคิวติดต่อราชการล่วงหน้า", serviceUrl: "#" },
    { icon: "🔎", title: "ติดตามสถานะคำร้อง", description: "ตรวจสอบความคืบหน้าของคำร้องหรือเรื่องที่ยื่นไว้ด้วยเลขที่อ้างอิง", serviceUrl: "#" },
    { icon: "⭐", title: "ประเมินความพึงพอใจ", description: "ร่วมประเมินความพึงพอใจต่อการให้บริการเพื่อพัฒนาการทำงาน", serviceUrl: "#" },
  ];
  for (let i = 0; i < eservices.length; i++) {
    await prisma.eService.create({ data: { ...eservices[i], sortOrder: i } });
  }

  // ---- ป๊อปอัพ ----
  await prisma.popup.deleteMany();
  await prisma.popup.create({
    data: {
      title: "ประกาศสำนักปลัด อบจ.นครราชสีมา",
      imageUrl: "/uploads/popup/sample.jpg",
      isEnabled: false,
    },
  });

  console.log("✅ seed เสร็จสมบูรณ์");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
