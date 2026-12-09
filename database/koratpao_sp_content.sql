--
-- PostgreSQL database dump
--

\restrict VsdcBNNj6VCw83w0DoPK2FawDCy45c3Y43hzHoEvpSjaOWdV4rbh0vqCXnbxkxx

-- Dumped from database version 17.12
-- Dumped by pg_dump version 17.12

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET transaction_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

ALTER TABLE IF EXISTS ONLY public."StructureMember" DROP CONSTRAINT IF EXISTS "StructureMember_personnelId_fkey";
ALTER TABLE IF EXISTS ONLY public."News" DROP CONSTRAINT IF EXISTS "News_authorId_fkey";
ALTER TABLE IF EXISTS ONLY public."NewsImage" DROP CONSTRAINT IF EXISTS "NewsImage_newsId_fkey";
ALTER TABLE IF EXISTS ONLY public."MenuItem" DROP CONSTRAINT IF EXISTS "MenuItem_parentId_fkey";
ALTER TABLE IF EXISTS ONLY public."Activity" DROP CONSTRAINT IF EXISTS "Activity_authorId_fkey";
ALTER TABLE IF EXISTS ONLY public."ActivityImage" DROP CONSTRAINT IF EXISTS "ActivityImage_activityId_fkey";
DROP INDEX IF EXISTS public."User_username_key";
DROP INDEX IF EXISTS public."User_email_key";
DROP INDEX IF EXISTS public."StructureMember_personnelId_level_sortOrder_idx";
DROP INDEX IF EXISTS public."Popup_isEnabled_sortOrder_idx";
DROP INDEX IF EXISTS public."Personnel_isActive_department_sortOrder_idx";
DROP INDEX IF EXISTS public."OnlineSystem_isActive_sortOrder_idx";
DROP INDEX IF EXISTS public."News_isActive_publishedAt_idx";
DROP INDEX IF EXISTS public."NewsImage_newsId_sortOrder_idx";
DROP INDEX IF EXISTS public."EService_isActive_sortOrder_idx";
DROP INDEX IF EXISTS public."Document_isActive_category_publishedAt_idx";
DROP INDEX IF EXISTS public."Agency_isActive_sortOrder_idx";
DROP INDEX IF EXISTS public."Activity_isActive_eventDate_idx";
ALTER TABLE IF EXISTS ONLY public._prisma_migrations DROP CONSTRAINT IF EXISTS _prisma_migrations_pkey;
ALTER TABLE IF EXISTS ONLY public."User" DROP CONSTRAINT IF EXISTS "User_pkey";
ALTER TABLE IF EXISTS ONLY public."StructureMember" DROP CONSTRAINT IF EXISTS "StructureMember_pkey";
ALTER TABLE IF EXISTS ONLY public."SiteSetting" DROP CONSTRAINT IF EXISTS "SiteSetting_pkey";
ALTER TABLE IF EXISTS ONLY public."Popup" DROP CONSTRAINT IF EXISTS "Popup_pkey";
ALTER TABLE IF EXISTS ONLY public."Personnel" DROP CONSTRAINT IF EXISTS "Personnel_pkey";
ALTER TABLE IF EXISTS ONLY public."OnlineSystem" DROP CONSTRAINT IF EXISTS "OnlineSystem_pkey";
ALTER TABLE IF EXISTS ONLY public."News" DROP CONSTRAINT IF EXISTS "News_pkey";
ALTER TABLE IF EXISTS ONLY public."NewsImage" DROP CONSTRAINT IF EXISTS "NewsImage_pkey";
ALTER TABLE IF EXISTS ONLY public."MenuItem" DROP CONSTRAINT IF EXISTS "MenuItem_pkey";
ALTER TABLE IF EXISTS ONLY public."EService" DROP CONSTRAINT IF EXISTS "EService_pkey";
ALTER TABLE IF EXISTS ONLY public."Document" DROP CONSTRAINT IF EXISTS "Document_pkey";
ALTER TABLE IF EXISTS ONLY public."Agency" DROP CONSTRAINT IF EXISTS "Agency_pkey";
ALTER TABLE IF EXISTS ONLY public."Activity" DROP CONSTRAINT IF EXISTS "Activity_pkey";
ALTER TABLE IF EXISTS ONLY public."ActivityImage" DROP CONSTRAINT IF EXISTS "ActivityImage_pkey";
DROP TABLE IF EXISTS public._prisma_migrations;
DROP TABLE IF EXISTS public."User";
DROP TABLE IF EXISTS public."StructureMember";
DROP TABLE IF EXISTS public."SiteSetting";
DROP TABLE IF EXISTS public."Popup";
DROP TABLE IF EXISTS public."Personnel";
DROP TABLE IF EXISTS public."OnlineSystem";
DROP TABLE IF EXISTS public."NewsImage";
DROP TABLE IF EXISTS public."News";
DROP TABLE IF EXISTS public."MenuItem";
DROP TABLE IF EXISTS public."EService";
DROP TABLE IF EXISTS public."Document";
DROP TABLE IF EXISTS public."Agency";
DROP TABLE IF EXISTS public."ActivityImage";
DROP TABLE IF EXISTS public."Activity";
DROP TYPE IF EXISTS public."Role";
--
-- Name: Role; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public."Role" AS ENUM (
    'ADMIN',
    'EDITOR'
);


SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- Name: Activity; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public."Activity" (
    id text NOT NULL,
    title text NOT NULL,
    "titleEn" text,
    description text NOT NULL,
    "descriptionEn" text,
    location text,
    "imageUrl" text,
    "eventDate" timestamp(3) without time zone,
    "isActive" boolean DEFAULT true NOT NULL,
    "sortOrder" integer DEFAULT 0 NOT NULL,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL,
    "authorId" text
);


--
-- Name: ActivityImage; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public."ActivityImage" (
    id text NOT NULL,
    "imageUrl" text NOT NULL,
    "sortOrder" integer DEFAULT 0 NOT NULL,
    "activityId" text NOT NULL
);


--
-- Name: Agency; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public."Agency" (
    id text NOT NULL,
    name text NOT NULL,
    "nameEn" text,
    "imageUrl" text,
    "websiteUrl" text NOT NULL,
    "isActive" boolean DEFAULT true NOT NULL,
    "sortOrder" integer DEFAULT 0 NOT NULL,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL
);


--
-- Name: Document; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public."Document" (
    id text NOT NULL,
    title text NOT NULL,
    "titleEn" text,
    category text NOT NULL,
    "fileUrl" text NOT NULL,
    "fileType" text DEFAULT 'PDF'::text NOT NULL,
    "fileSize" text,
    "publishedAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "isActive" boolean DEFAULT true NOT NULL,
    "sortOrder" integer DEFAULT 0 NOT NULL,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL
);


--
-- Name: EService; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public."EService" (
    id text NOT NULL,
    title text NOT NULL,
    "titleEn" text,
    description text NOT NULL,
    "descriptionEn" text,
    icon text DEFAULT '💻'::text NOT NULL,
    "serviceUrl" text NOT NULL,
    "isActive" boolean DEFAULT true NOT NULL,
    "sortOrder" integer DEFAULT 0 NOT NULL,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL
);


--
-- Name: MenuItem; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public."MenuItem" (
    id text NOT NULL,
    label text NOT NULL,
    "labelEn" text,
    url text NOT NULL,
    "sortOrder" integer DEFAULT 0 NOT NULL,
    "isActive" boolean DEFAULT true NOT NULL,
    "parentId" text
);


--
-- Name: News; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public."News" (
    id text NOT NULL,
    title text NOT NULL,
    "titleEn" text,
    content text NOT NULL,
    "contentEn" text,
    "imageUrl" text,
    "publishedAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "isActive" boolean DEFAULT true NOT NULL,
    "sortOrder" integer DEFAULT 0 NOT NULL,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL,
    "authorId" text
);


--
-- Name: NewsImage; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public."NewsImage" (
    id text NOT NULL,
    "imageUrl" text NOT NULL,
    "sortOrder" integer DEFAULT 0 NOT NULL,
    "newsId" text NOT NULL
);


--
-- Name: OnlineSystem; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public."OnlineSystem" (
    id text NOT NULL,
    name text NOT NULL,
    "nameEn" text,
    "iconUrl" text,
    "systemUrl" text NOT NULL,
    "isActive" boolean DEFAULT true NOT NULL,
    "sortOrder" integer DEFAULT 0 NOT NULL,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL
);


--
-- Name: Personnel; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public."Personnel" (
    id text NOT NULL,
    name text NOT NULL,
    "nameEn" text,
    "position" text NOT NULL,
    "positionEn" text,
    department text NOT NULL,
    "photoUrl" text,
    "isLead" boolean DEFAULT false NOT NULL,
    "isActive" boolean DEFAULT true NOT NULL,
    "sortOrder" integer DEFAULT 0 NOT NULL,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL,
    "structureTitle" text,
    "structureTitleEn" text,
    "structureImageUrl" text
);


--
-- Name: Popup; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public."Popup" (
    id text NOT NULL,
    title text,
    "imageUrl" text NOT NULL,
    "linkUrl" text,
    "isEnabled" boolean DEFAULT false NOT NULL,
    "startAt" timestamp(3) without time zone,
    "endAt" timestamp(3) without time zone,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL,
    "titleEn" text,
    "linkNewTab" boolean DEFAULT true NOT NULL,
    "showOn" text DEFAULT 'home'::text NOT NULL,
    frequency text DEFAULT 'daily'::text NOT NULL,
    "sortOrder" integer DEFAULT 0 NOT NULL
);


--
-- Name: SiteSetting; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public."SiteSetting" (
    id text NOT NULL,
    "siteName" text DEFAULT 'สำนักปลัดองค์การบริหารส่วนจังหวัดนครราชสีมา'::text NOT NULL,
    "siteNameEn" text DEFAULT 'Office of the Secretary, Nakhon Ratchasima PAO'::text,
    description text,
    "logoUrl" text,
    "faviconUrl" text,
    theme text DEFAULT 'orange'::text NOT NULL,
    "primaryColor" text DEFAULT '#e06c12'::text NOT NULL,
    address text,
    phone text,
    email text,
    "facebookUrl" text,
    "mapEmbedUrl" text,
    "updatedAt" timestamp(3) without time zone NOT NULL,
    "footerCredit" text,
    "officeHours" text,
    "privacyPolicy" text,
    stats jsonb,
    "termsOfService" text,
    "descriptionEn" text,
    "headerImageUrl" text,
    "defaultLang" text DEFAULT 'th'::text NOT NULL,
    "langSwitcher" boolean DEFAULT true NOT NULL,
    "addressEn" text,
    "officeHoursEn" text,
    "footerCreditEn" text
);


--
-- Name: StructureMember; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public."StructureMember" (
    id text NOT NULL,
    "personnelId" text NOT NULL,
    name text NOT NULL,
    "nameEn" text,
    "position" text,
    "positionEn" text,
    "photoUrl" text,
    level integer DEFAULT 2 NOT NULL,
    "sortOrder" integer DEFAULT 0 NOT NULL,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL,
    section text,
    "sectionEn" text
);


--
-- Name: User; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public."User" (
    id text NOT NULL,
    email text NOT NULL,
    name text,
    "passwordHash" text NOT NULL,
    role public."Role" DEFAULT 'EDITOR'::public."Role" NOT NULL,
    "isActive" boolean DEFAULT true NOT NULL,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL,
    username text
);


--
-- Name: _prisma_migrations; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public._prisma_migrations (
    id character varying(36) NOT NULL,
    checksum character varying(64) NOT NULL,
    finished_at timestamp with time zone,
    migration_name character varying(255) NOT NULL,
    logs text,
    rolled_back_at timestamp with time zone,
    started_at timestamp with time zone DEFAULT now() NOT NULL,
    applied_steps_count integer DEFAULT 0 NOT NULL
);


--
-- Data for Name: Activity; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public."Activity" (id, title, "titleEn", description, "descriptionEn", location, "imageUrl", "eventDate", "isActive", "sortOrder", "createdAt", "updatedAt", "authorId") FROM stdin;
cmx8pv9rn000uven45mwtg2rd	ฝ่ายส่งเสริมการท่องเที่ยว ร่วมประชุมคณะดำเนินการจัดงานพัฒนาเศรษฐกิจสร้างสรรค์ “ย่านจอมพล” ครั้งที่ 1/2569	\N	วันอังคารที่ 13 มกราคม 2569 เวลา 13.30 น. #นางยลดา หวังศุภกิจโกศล #นายกองค์การบริหารส่วนจังหวัดนครราชสีมา มอบหมายให้ฝ่ายส่งเสริมการท่องเที่ยว ร่วมประชุมคณะดำเนินการจัดงานพัฒนาเศรษฐกิจสร้างสรรค์ “ย่านจอมพล” ครั้งที่ 1/2569 ณ ห้องประชุมวัฒนสาธร สำนักงานวัฒนธรรมจังหวัดนครราชสีมา โดยมี #นายวิจิตร กิจวิรัตน์ รองผู้ว่าราชการจังหวัดนครราชสีมา ให้เกียรติเป็นประธานในที่ประชุม เพื่อวางแผน กำหนดแนวทางการดำเนินงาน พัฒนาย่านเศรษฐกิจสร้างสรรค์ “จอมพล คนกันเอ๋ง” และบริเวณพื้นที่ใกล้เคียง ในช่วงเดือนกุมภาพันธ์ - เดือนมีนาคม 2569 ต่อไป\r\n#นายกหน่อย #อบจโคราช \r\n#โคราชเที่ยวได้ทุกเดือน\r\n#สร้างคนสร้างเศรษฐกิจสร้างเมืองโคราช\r\n#เที่ยวโคราช\r\n#โคราชเที่ยวได้ทุกเดือน\r\n#ฝ่ายส่งเสริมการท่องเที่ยว\r\n#สำนักปลัดองค์การบริหารส่วนจังหวัดนครราชสีมา\r\n#องค์การบริหารส่วนจังหวัดนครราชสีมา\r\n#ของดีบ้านเรา \r\n#จังหวัดนครราชสีมา	\N	สำนักงานวัฒนธรรมจังหวัดนครราชสีมา	/uploads/activities/e6b9b3d5-d530-4ad2-a08e-cf17adbdd350.webp	2026-02-19 17:00:00	t	0	2026-12-04 08:23:26.003	2026-12-04 08:23:26.003	\N
cmx8pw8e1000wven4oghgdl7j	ประชุมหัวหน้าส่วนราชการ ครั้งที่ 1/2569 ประจำเดือนมกราคม 2569เพื่อมอบนโยบายในการปฏิบัติราชการ	\N	#นายวุฒิชัย_วงค์ปัญโญ \r\nปลัดองค์การบริหารส่วนจังหวัด เป็นประธานการประชุมหัวหน้าส่วนราชการ ครั้งที่ 1/2569 ประจำเดือนมกราคม 2569เพื่อมอบนโยบายในการปฏิบัติราชการและติดตามผลการดำเนินงานรวมทั้งปัญหาอุปสรรคในการปฏิบัติงานต่างๆ \r\n#โดยมีนางบุญสุดา_แก้วกระจาย_หัวหน้าสำนักปลัดและเจ้าหน้าที่ผู้เกี่ยวข้องทำหน้าที่ฝ่ายเลขานุการ ณ ห้องประชุมรวงผึ้งอบจ.นครราชสีมา\r\n#สำนักปลัดฯ \r\n#ฝ่ายอำนวยการ\r\n#อบจ_นครราชสีมา	\N	ลานย่าโม	/uploads/activities/9f18e972-3dd6-4a8c-8f04-32bf64615606.webp	2026-01-11 17:00:00	t	0	2026-12-04 08:24:10.874	2026-12-04 08:25:14.096	\N
cmx8px2bx000yven4vxwc89is	ฝ่ายส่งเสริมการท่องเที่ยว อบจ.นม.ร่วมงานแถลงข่าวอาเซียนพาราเกมส์ ครั้งที่ 13	\N	วันพฤหัสบดีที่ 8 มกราคม 2569 เวลา 16.00 น. #นางบุญสุดา_แก้วกระจาย_หัวหน้าสำนักปลัด  มอบหมายให้ นางสาวอังศุมาลี ศรีสุนนท์ หัวหน้าฝ่ายส่งเสริมการท่องเที่ยว นำคณะเจ้าหน้าที่ในสังกัด ร่วมงานแถลงข่าวการจัดการแข่งกีฬาอาเซียนพาราเกมส์ ครั้งนี้ 13 ณ บริเวณลานกิจกรรม ชั้น 1 เดอะมอลล์โคราช  โดยมี #นายอนุพงศ์ สุขสมนิตย์ ผวจ.นครราชสีมา, #นางยลดา หวังศุภกิจโกศล นายก อบจ.นครราชสีมา, #นายไมตรี  คงเรือง นายกสมาคมกีฬาคนพิการแห่งประเทศไทยในพระบรมราชูปถัมภ์, #นายธนากร  ประพฤทธิพงษ์ กรรมการสมาคมกีฬาแห่ง จ.นครราชสีมา และ #พ.ต.อ.เอนก  ศรีกิจรัตน์ รอง ผบก.ตร.ภ.จว.นครราชสีมา ร่วมกันแถลงข่าวการจัดการแข่งขันกีฬาอาเซียนพาราเกมส์ ครั้งที่ 13 พ.ศ. 2568 (ค.ศ.2025) ที่จะจัดขึ้น ณ จังหวัดนครราชสีมา ระหว่างวันที่ 20 – 26 มกราคม 2569 ซึ่งมี นายปรีชา ลิ้มอั่ว ผจก.ปฏิบัติการ บ.เดอะมอลล์ราชสีมา จำกัด กล่าวต้อนรับผู้ร่วมแถลงข่าว ท่ามกลางสื่อมวลชนร่วมทำข่าวเป็นจำนวนมาก \r\n#นายกหน่อย #อบจโคราช \r\n#โคราชเที่ยวได้ทุกเดือน\r\n#สร้างคนสร้างเศรษฐกิจสร้างเมืองโคราช\r\n#เที่ยวโคราช\r\n#โคราชเที่ยวได้ทุกเดือน\r\n#ฝ่ายส่งเสริมการท่องเที่ยว\r\n#สำนักปลัดองค์การบริหารส่วนจังหวัดนครราชสีมา\r\n#องค์การบริหารส่วนจังหวัดนครราชสีมา\r\n#ของดีบ้านเรา \r\n#จังหวัดนครราชสีมา	\N	สวนสาธารณะบุ่งตาหลั่ว	/uploads/activities/57242bc1-9296-4c2b-905e-6fdee945e20f.webp	2026-01-07 17:00:00	t	0	2026-12-04 08:24:49.677	2026-12-04 08:24:49.677	\N
cmx8pz2i10011ven46dp9ggd3	ประชุมปรึกษาหารือโครงการก่อสร้างอาคาร สนง.อบจ.(แห่งใหม่)	\N	ประชุมปรึกษาหารือโครงการก่อสร้างอาคาร สนง.อบจ.(แห่งใหม่)\r\nวันที่ 26 ธันวาคม 2568 ณ ห้องประชุมรวงผึ้ง อบจ.นครราชสีมา \r\n#นายสาทิช_บวชสันเทียะ รองนายก อบจ.นครราชสีมา เป็นประธานการประชุมปรึกษาหารือโครงการก่อสร้างอาคาร(แห่งใหม่) พร้อมด้วย\r\nนายภาษิต ชนะบุญ รองปลัดอบจ.นครราชสีมา\r\nนายธรรมบาล ฉิมพลี รองปลัดอบจ.นครราชสีมา\r\n#นางบุญสุดา_แก้วกระจาย_หัวหน้าสำนักปลัด \r\nสำนักช่าง, สำนักคลัง, กองยุทธศาสตร์และงบประมาณ, หัวหน้าฝ่ายนิติการ, นิติกรชำนาญการพิเศษ, ข้าราชการ อบจ.นครราชสีมา และหน่วยงานอื่นที่เกี่ยวข้อง\r\nร่วมกับคณะทำงานด้านกฎหมายโครงการก่อสร้างอาคาร สำนักงานองค์การบริหารส่วนจังหวัดนครราชสีมา(แห่งใหม่)  เพื่อประชุมปรึกษาหารือแนวทางปฏิบัติการดำเนินโครงการให้ถูกต้องตามระเบียบกฎหมาย	\N	ห้องประชุมรวงผึ้ง อบจ.นครราชสีมา	/uploads/activities/dccae7ae-9552-4cc6-9d65-26cce2dfeed4.webp	2025-12-25 17:00:00	t	0	2026-12-04 08:26:23.209	2026-12-04 08:26:56.697	\N
cmx8q2mj30014ven44zua0s54	ประชุมเตรียมการรับเสด็จและถวายความปลอดภัย	\N	ประชุมเตรียมการรับเสด็จและถวายความปลอดภัย\r\n#ดร_ยลดา__หวังศุภกิจโกศล_นายกองค์การบริหารส่วนจังหวัดนครราชสีมา \r\nมอบหมาย #นางบุญสุดา_แก้วกระจายหัวหน้าปลัดฯ ร่วมประชุมเตรียมการรับเสด็จพระเจ้าลูกยาเธอ เจ้าฟ้าทีปังกรรัศมีโชติ มหาวชิโรตตมางกูร สิริบูลยราชกุมาร ในวันพฤหัสบดีที่ 18 ธันวาคม  2568 เวลา 10.30 น. ณ โรงพยาบาลค่ายสุรนารี \r\nโดยสมเด็จพระเจ้าลูกยาเธอ เจ้าฟ้าทีปังกรรัศมีโชติฯ มีพระประสงค์เสด็จฯ พร้อมด้วย พลโทหญิง เจ้าคุณพระสิรินาถ พิลาสกัลยาณี \r\nไปเยี่ยมทหารที่ได้รับบาดเจ็บจากสถานการณ์การสู้รบในพื้นที่ชายแดนไทย - กัมพูชา \r\nณ โรงพยาบาลค่ายสุรนารี \r\nในวันเสาร์ที่ 20 ธันวาคม 2568 \r\n#สำนักปลัด\r\n#อบจ_นครราชสีมา\r\n#นายกหน่อย\r\n#สร้างคน_สร้างเศรษฐกิจ_สร้างเมืองโคราช	\N	รงพยาบาลค่ายสุรนารี	/uploads/activities/6148bbe5-5116-4ff3-8ccb-412b693eab42.webp	2025-12-17 17:00:00	t	0	2026-12-04 08:29:09.136	2026-12-04 08:29:09.136	\N
cmx8q4fnh0016ven47g074pbl	ประชุม คกก.ติดตามและประเมินผล แผนพัฒนา อบจ. เพื่อขับเคลื่อนงานด้านแผนพัฒนาท้องถิ่น	\N	การประชุม คกก.ติดตามและประเมินผล แผนพัฒนา อบจ.\r\nเพื่อขับเคลื่อนงานด้านแผนพัฒนาท้องถิ่น\r\n     วันที่ 17 ธันวาคม 2568 \r\nณ ห้องประชุมรวงผึ้ง อบจ.นครราชสีมา \r\n#นายสาทิช_บวชสันเทียะ รองนายก อบจ.นครราชสีมา ร่วมประชุมคณะกรรมการติดตามและประเมินผลแผนพัฒนา อบจ.นครราชสีมา #โดยมีนายชัยยงค์_ฮมภิรมย์ \r\nเป็นประธานคณะกรรมการติดตามและประเมินผล\r\n#นางบุญสุดา_แก้วกระจาย_หัวหน้าสำนักปลัด เป็นกรรมการและเลขานุการ พร้อมด้วย ผู้ทรงคุณวุฒิ \r\nผู้แทนประชาคมท้องถิ่น สมาชิกสภา อบจ. หัวหน้าส่วนราชการระดับจังหวัด และหัวหน้าส่วนราชการ อบจ. \r\nและเจ้าหน้าที่ผู้เกี่ยวข้องเข้าร่วมประชุม\r\nโดยคณะกรรมการได้มีการรายงานผลการลงพื้นที่ติดตามประเมินผลด้านโครงสร้างพื้นฐาน ประจำปีงบประมาณ 2568 ที่ดำเนินการแล้วเสร็จให้ที่ประชุมรับทราบจำนวน 6 อำเภอ รวม 10 โครงการ และรายงานผลการติดตามและประเมินผลการติดตามและประเมินแผนพัฒนาสุขภาพระดับพื้นที่ ของ อบจ.นครราชสีมา ประจำปีงบประมาณ 2568\r\n    ในการประชุมดังกล่าวได้เสนอเรื่องพิจารณา ได้แก่ \r\n(1) ผลการประเมินติดตามและประเมินผลยุทธศาสตร์เพื่อความสอดคล้องแผนพัฒนาท้องถิ่นขององค์กรปกครองส่วนท้องถิ่น (อปท.) (พ.ศ. 2566 – 2570)\r\n(2) ผลการประเมินการติดตามและประเมินผลโครงการเพื่อความสอดคล้องแผนพัฒนาท้องถิ่นของ อปท. ประจำปีงบประมาณ พ.ศ. 2569\r\n(3) พิจารณาร่างรายงานการติดตามประเมินผลแผนพัฒนา ประจำปีงบประมาณ พ.ศ. 2568 \r\n     ซึ่งที่ประชุมได้เห็นชอบให้ดำเนินการทั้ง 3 เรื่อง เพื่อขับเคลื่อนงานด้านแผนพัฒนาท้องถิ่น ให้เกิดความถูกต้อง แม่นยำ และเป็นรูปธรรม เกิดประโยชน์สูงสุดต่อพี่น้องประชาชนชาว จ.นครราชสีมา\r\n#สำนักปลัด\r\n#อบจ.โคราช\r\n#นายกหน่อย \r\n#สร้างคน_สร้างเศรษฐกิจ_สร้างเมืองโคราช	\N	ศาลาประชาคม อำเภอเมืองนครราชสีมา	/uploads/activities/e9db8afd-fbc9-47c9-a38e-d28e211ed9c7.webp	2025-12-16 17:00:00	t	0	2026-12-04 08:30:33.533	2026-12-04 08:30:33.533	\N
\.


--
-- Data for Name: ActivityImage; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public."ActivityImage" (id, "imageUrl", "sortOrder", "activityId") FROM stdin;
cmx8pv9rn000vven4z6k0x72q	/uploads/activities/e6b9b3d5-d530-4ad2-a08e-cf17adbdd350.webp	0	cmx8pv9rn000uven45mwtg2rd
cmx8px2bx000zven46jhamsv0	/uploads/activities/57242bc1-9296-4c2b-905e-6fdee945e20f.webp	0	cmx8px2bx000yven4vxwc89is
cmx8pxl680010ven4oml9edpf	/uploads/activities/9f18e972-3dd6-4a8c-8f04-32bf64615606.webp	0	cmx8pw8e1000wven4oghgdl7j
cmx8pzsc90013ven4pz83q1i1	/uploads/activities/dccae7ae-9552-4cc6-9d65-26cce2dfeed4.webp	0	cmx8pz2i10011ven46dp9ggd3
cmx8q2mj30015ven4882aqkt5	/uploads/activities/6148bbe5-5116-4ff3-8ccb-412b693eab42.webp	0	cmx8q2mj30014ven44zua0s54
cmx8q4fnh0017ven4dbiupe8h	/uploads/activities/e9db8afd-fbc9-47c9-a38e-d28e211ed9c7.webp	0	cmx8q4fnh0016ven47g074pbl
\.


--
-- Data for Name: Agency; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public."Agency" (id, name, "nameEn", "imageUrl", "websiteUrl", "isActive", "sortOrder", "createdAt", "updatedAt") FROM stdin;
cmx4hzat8000jvesc9mar4p6q	องค์การบริหารส่วนจังหวัดนครราชสีมา	\N	\N	https://www.koratpao.go.th/	t	0	2026-12-01 09:31:32.348	2026-12-01 09:31:32.348
cmx4hzat9000kvesceptjcddq	จังหวัดนครราชสีมา	\N	\N	https://www2.nakhonratchasima.go.th/	t	1	2026-12-01 09:31:32.35	2026-12-01 09:31:32.35
cmx4hzata000lvesc0yo2ii53	เทศบาลนครนครราชสีมา	\N	\N	https://www.koratcity.go.th/	t	2	2026-12-01 09:31:32.35	2026-12-01 09:31:32.35
cmx4hzatb000mvesc8a9d30de	กรมส่งเสริมการปกครองท้องถิ่น	\N	\N	https://www.dla.go.th/	t	3	2026-12-01 09:31:32.351	2026-12-01 09:31:32.351
\.


--
-- Data for Name: Document; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public."Document" (id, title, "titleEn", category, "fileUrl", "fileType", "fileSize", "publishedAt", "isActive", "sortOrder", "createdAt", "updatedAt") FROM stdin;
cmx4hzatn000wvescjkx8agjp	รายงานผลการปฏิบัติงานประจำปีงบประมาณ 2568	\N	รายงาน	/uploads/documents/sample.pdf	PDF	3.1 MB	2026-12-01 09:31:32.364	t	1	2026-12-01 09:31:32.364	2026-12-01 09:31:32.364
cmx4hzato000xvescgqmomnnn	ประกาศประกวดราคาจัดซื้อครุภัณฑ์สำนักงาน	\N	จัดซื้อจัดจ้าง	/uploads/documents/sample.pdf	PDF	820 KB	2026-12-01 09:31:32.365	t	2	2026-12-01 09:31:32.365	2026-12-01 09:31:32.365
cmx4hzatp000yvescj3znzxj5	แบบฟอร์มคำร้องทั่วไป	\N	แบบฟอร์ม	/uploads/documents/sample.docx	DOCX	45 KB	2026-12-01 09:31:32.366	t	3	2026-12-01 09:31:32.366	2026-12-01 09:31:32.366
cmx4hzatq000zvesc3k2bntfw	แบบฟอร์มขออนุมัติใช้ห้องประชุม	\N	แบบฟอร์ม	/uploads/documents/sample.xlsx	XLSX	32 KB	2026-12-01 09:31:32.366	t	4	2026-12-01 09:31:32.366	2026-12-01 09:31:32.366
cmx4hzatr0010vesc6wvapx7h	คู่มือสำหรับประชาชน — การขอข้อมูลข่าวสารราชการ	\N	คู่มือ	/uploads/documents/sample.pdf	PDF	1.2 MB	2026-12-01 09:31:32.367	t	5	2026-12-01 09:31:32.367	2026-12-01 09:31:32.367
cmx4hzatr0011veschts8i4yq	ข้อบัญญัติงบประมาณรายจ่ายประจำปี 2569	\N	ข้อบัญญัติ	/uploads/documents/sample.pdf	PDF	5.6 MB	2026-12-01 09:31:32.368	t	6	2026-12-01 09:31:32.368	2026-12-01 09:31:32.368
cmx4hzatm000vvescmu7t4q5a	แผนพัฒนาท้องถิ่น (พ.ศ. 2566–2570)	\N	แผนงาน	/uploads/documents/sample.pdf	PDF	2.4 MB	2026-12-01 00:00:00	t	0	2026-12-01 09:31:32.362	2026-12-02 03:36:14.092
\.


--
-- Data for Name: EService; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public."EService" (id, title, "titleEn", description, "descriptionEn", icon, "serviceUrl", "isActive", "sortOrder", "createdAt", "updatedAt") FROM stdin;
cmx4hzatu0012vescvjo0mi8j	รับเรื่องร้องเรียน / ร้องทุกข์	\N	แจ้งเรื่องร้องเรียนการทุจริต หรือร้องทุกข์ปัญหาความเดือดร้อนออนไลน์	\N	📢	#	t	0	2026-12-01 09:31:32.37	2026-12-01 09:31:32.37
cmx4hzatv0013vesccb4h93wu	ขอข้อมูลข่าวสารราชการ	\N	ยื่นคำขอข้อมูลข่าวสารตาม พ.ร.บ.ข้อมูลข่าวสารของราชการ พ.ศ. 2540	\N	📄	#	t	1	2026-12-01 09:31:32.372	2026-12-01 09:31:32.372
cmx4hzatw0014vesc6jpbbcc5	แจ้งซ่อม / แจ้งเหตุสาธารณภัย	\N	แจ้งปัญหาสาธารณูปโภคหรือเหตุสาธารณภัยในพื้นที่รับผิดชอบ	\N	🛠️	#	t	2	2026-12-01 09:31:32.372	2026-12-01 09:31:32.372
cmx4hzatx0015vescpim1u7uu	จองห้องประชุม / จองคิว	\N	จองใช้ห้องประชุมของหน่วยงาน หรือจองคิวติดต่อราชการล่วงหน้า	\N	🗓️	#	t	3	2026-12-01 09:31:32.373	2026-12-01 09:31:32.373
cmx4hzatx0016vescelcvf4jo	ติดตามสถานะคำร้อง	\N	ตรวจสอบความคืบหน้าของคำร้องหรือเรื่องที่ยื่นไว้ด้วยเลขที่อ้างอิง	\N	🔎	#	t	4	2026-12-01 09:31:32.374	2026-12-01 09:31:32.374
cmx4hzaty0017vescpwi1ydzk	ประเมินความพึงพอใจ	\N	ร่วมประเมินความพึงพอใจต่อการให้บริการเพื่อพัฒนาการทำงาน	\N	⭐	#	t	5	2026-12-01 09:31:32.374	2026-12-01 09:31:32.374
\.


--
-- Data for Name: MenuItem; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public."MenuItem" (id, label, "labelEn", url, "sortOrder", "isActive", "parentId") FROM stdin;
cmx4hzasi0002vescgg21mueh	หน้าแรก	Home	/	0	t	\N
cmx5uhl9z0000vef0grf33md4	ข่าวประชาสัมพันธ์	News	/news	1	t	\N
cmx4hzasj0003vescxoyco6yh	ทำเนียบบุคลากร	Personnel	/personnel	2	t	\N
cmx4hzask0004vescu03k7xq7	กิจกรรม	Activities	/activities	3	t	\N
cmx4hzasl0005vescduht9a67	เอกสารดาวน์โหลด	Documents	/documents	4	t	\N
cmx4hzasm0006vescitfu6f8n	E-Service	E-Service	/eservice	5	t	\N
cmx4hzasm0007vescqd2fxxp2	ติดต่อเรา	Contact	/#contact	6	t	\N
\.


--
-- Data for Name: News; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public."News" (id, title, "titleEn", content, "contentEn", "imageUrl", "publishedAt", "isActive", "sortOrder", "createdAt", "updatedAt", "authorId") FROM stdin;
cmx8oybi10000ven4mttv7ksi	พัฒนาศักยภาพประชาชนตามศาสตร์พระราชา	\N	นายวีระชาติ ทุ่งไผ่แหลม รองนายก อบจ.นครราชสีมา เป็นประธานเปิดโครงการอบรมพัฒนาศักยภาพประชาชนทั่วไป อำเภอบ้านเหลื่อม ตามศาสตร์พระราชาสู่การปฏิบัติของชุมชน เพื่อให้ประชาชนมีความรู้ มีความเข้าใจในศาสตร์พระราชา ตามแนวทางเศรษฐกิจพอเพียง สามารถนำองค์ความรู้มาปรับใช้เพื่อส่งเสริมและพัฒนาต่อยอดอาชีพอย่างต่อเนื่อง ณ หอประชุมโรงเรียนบ้านเหลื่อมพิทยาสรรพ์ กลุ่มเป้าหมาย มากกว่า 300 คน	\N	/uploads/news/1a9b7a88-83ab-473f-914c-09fb3a78f3a4.webp	2026-02-01 17:00:00	t	0	2026-12-04 07:57:48.602	2026-12-04 07:58:34.921	\N
cmx8p2mo20007ven4ejsrdafe	พิธีบำเพ็ญพระราชกุศล สตมวาร (100 วัน)	\N	พิธีบำเพ็ญพระราชกุศลสตมวาร “สมเด็จพระบรมราชชนนีพันปีหลวง”\r\nวันที่ 31 มกราคม 2569 ที่ วัดสุทธจินดา วรวิหาร #นายจิระเดช ธาดากาญจน์กิจ เลขานุการนายก อบจ.นครราชสีมา ร่วมพิธีบำเพ็ญพระราชกุศลสตมวาร (ครบ 100 วัน) ถวายพระราชกุศลแด่สมเด็จพระนางเจ้าสิริกิติ์ พระบรมราชินีนาถ พระบรมราชชนนีพันปีหลวง \r\nโดยมี พระเทพสีมาภรณ์ เจ้าคณะจังหวัดนครราชสีมา เป็นประธานฝ่ายสงฆ์, นายอนุพงศ์ สุขสมนิตย์ ผวจ.นครราชสีมา เป็นประธานฝ่ายฆราวาส พร้อมด้วย หัวหน้าส่วนราชการ และข้าราชการทุกหมู่เหล่า ร่วมพิธี	\N	/uploads/news/984bfc61-aa70-4c17-a8b3-5d59d2071ace.webp	2026-02-01 17:00:00	t	0	2026-12-04 08:01:09.699	2026-12-04 08:01:09.699	\N
cmx8p43de000bven4v14o3iuy	ดร.ยลดา หวังศุภกิจโกศล นายก อบจ.นม.พร้อมคณะผู้บริหาร นำบุคลากรในสังกัดทุกส่วนเข้าร่วมพิธีปิดอาเซียนพาราเกมส์ ครั้งที่ 13 ณ สนามกีฬาเฉลิมพระเกียรติ 80 พรรษา จ.นครราชสีมา	\N	ดร.ยลดา หวังศุภกิจโกศล นายก อบจ.นม.พร้อมคณะผู้บริหาร นำบุคลากรในสังกัดทุกส่วนเข้าร่วมพิธีปิดอาเซียนพาราเกมส์ ครั้งที่ 13 ณ สนามกีฬาเฉลิมพระเกียรติ 80 พรรษา จ.นครราชสีมา \r\nในการนี้ นางบุญสุดา แก้วกระจาย หัวหน้าสำนักปลัดฯ ได้นำเจ้าหน้าที่ในสังกัดเข้าร่วมด้วย\r\n      ซึ่งพิธีปิดดังกล่าวจัดอย่างยิ่งใหญ่ สวยงาม ตระการตา ภายใต้บรรยากาศของความม่วนซื่น ม่วนหลาย ม่วนอีหลี\r\nของวงดนตรีประถมบันเทิงศิลป์	\N	/uploads/news/21cfb5b9-0ba5-4662-adb0-277011f90060.webp	2026-02-01 17:00:00	t	0	2026-12-04 08:02:18.003	2026-12-04 08:02:18.003	\N
cmx8p5jle000fven4dx5lval3	ผลการนับคะแนนอย่างไม่เป็นทางการ	\N	ผลการเลือกตั้ง ส.อบจ.อ.ด่านขุนทด เขต 2 แทนตำแหน่งที่ว่าง “อย่างไม่เป็นทางการ” \r\nนายวุฒิชัย วงค์ปัญโญ ปลัด อบจ.นครราชสีมา ในฐานะ ผอ.กกต.ประจำ อบจ.นครราชสีมา พร้อมด้วย นายภาษิต  ชนะบุญ รองปลัด อบจ., นายธรรมบาล  ฉิมพลี รองปลัด อบจ.และคณะกรรมการการเลือกตั้งประจำ อบจ.นครราชสีมา ได้ดำเนินการจัดการเลือกตั้ง สมาชิกสภา อบจ.นครราชสีมา อ.ด่านขุนทด เขตเลือกตั้งที่ 2 (แทนตำแหน่งที่ว่าง) ภายหลังจากที่สมาชิกสภา อบจ. คนเดิม ได้ยื่นหนังสือลาออก อบจ.นครราชสีมา จึงได้กำหนดให้มีการเลือกตั้งสมาชิกสภาฯ แทนตำแหน่งที่ว่าง โดยกำหนดระยะเวลาการรับสมัครรับเลือกตั้ง ระหว่างวันที่ 8 – 12 ธันวาคม 2568 และกำหนดวันเลือกตั้ง ในวันอาทิตย์ที่ 18 มกราคม 2569 นั้น \r\nโดยในวันที่ 18 มกราคม 2569 ได้ดำเนินการจัดการเลือกตั้ง ตั้งแต่เวลา 08.00 น. ถึง 17.00 น. ภาพรวมเป็นไปด้วยความเรียบร้อย มีประชาชนผู้มีสิทธิเลือกตั้งเดินทางมาลงคะแนน ณ หน่วยเลือกตั้งอย่างต่อเนื่องตลอดทั้งวัน จนถึงเวลาปิดหีบในเวลา 17.00 น. คณะกรรมการประจำหน่วยเลือกตั้ง ได้นับคะแนนเสร็จสิ้น และได้ทยอยเดินทางนำอุปกรณ์พร้อมบัตรเลือกตั้ง และผลคะแนนส่งมอบ ณ หอประชุมอำเภอด่านขุนทด จนถึง ณ เวลา 19.21 น. หน่วยเลือกตั้งพื้นที่ ทต.หนองบัวตะเกียด ส่งมอบเป็นหน่วยสุดท้าย โดยมี นายวิชิต  สุบุญมา พนักงานการเลือกตั้งชำนาญการ  ผู้แทน ผอ.กกต.ประจำ จ.นครราชสีมา, นายอนันต์  ถ้ำทอง ปธ.กกต.ประจำ อบจ., พ.ต.อ.ราชศักดิ์  ญาณอุบล กกต.ประจำ อบจ., พ.อ.วีระศักดิ์  สาระชาติ กกต.ประจำ อบจ., นายพศวีร์  สมใจ กกต.ประจำ อบจ., นายวินุลาศ  เจริญชัย กกต.ประจำ อบจ. และเจ้าหน้าที่ที่เกี่ยวข้องร่วมสังเกตการณ์ ทำให้การเลือกตั้งและการประกาศผลการเลือกตั้งอย่างไม่เป็นทางการเป็นไปด้วยความเรียบร้อย\r\nสำหรับการเลือกตั้งครั้งนี้ มีผู้สมัครรับเลือกตั้งเป็น ส.อบจ.อ.ด่านขุนทด เขต 2 (แทนตำแหน่งที่ว่าง) จำนวน 3 คน พื้นที่อยู่ในเขตเลือกตั้ง ได้แก่ ทต.หนองบัวตะเกียด, ทต.หนองกราด, ต.หนองไทร, ต.โนนเมืองพัฒนา, ต.หนองบัวละคร, ต.กุดพิมาน, ต.หนองกราด, ต.บ้านแปรง, ทต.ด่านขุนทด และต.ด่านขุนทด จำนวนหน่วยเลือกตั้ง 117 หน่วย ผู้มีสิทธิเลือกตั้ง จำนวน 51,578 คน มาใช้สิทธิเลือกตั้ง จำนวน 29,267 คน ผู้ไม่มาใช้สิทธิเลือกตั้ง จำนวน 22,311 คน บัตรดี 27,310 บัตร  บัตรเสีย 923 บัตร และ ไม่ลงคะแนน 1,034 บัตร \r\nโดยผลคะแนนการเลือกตั้งอย่างไม่เป็นทางการ ปรากฏดังนี้\r\n🥇หมายเลข 1 นายธีรวิทย์ พิทยาภรณ์ ได้ 12,965 คะแนน ลำดับที่ 1\r\n🥈หมายเลข 2 นางสิรินทร์ชญา ศิริพูลกีรติ ได้ 12,568 คะแนน ลำดับที่ 2\r\n🥉หมายเลข 3 นางเบญจรัตน์ ศิริชู ได้ 1,777 คะแนน ลำดับที่ 3\r\n#อบจโคราช #เลือกตั้งสมาชิกสภาอบจ\r\n#ผลการเลือกตั้งอย่างไม่เป็นทางการ\r\n#prkoratpao	\N	/uploads/news/245357fd-2ca2-479f-92c1-27196f04e784.webp	2026-01-31 17:00:00	t	0	2026-12-04 08:03:25.683	2026-12-04 08:03:41.604	\N
cmx8p7low000mven4w96d0tnb	18 มกราคมของทุกปี วันกองทัพไทย และวันยุทธหัตถีของสมเด็จพระนเรศวรมหาราช	\N	วันที่ 18 มกราคม 2569 ที่ บริเวณลานหน้าสโมสรร่วมเริงไชย ค่ายสุรนารี #นายสาทิช บวชสันเทียะ รองนายก อบจ.นครราชสีมา ร่วมเป็นเกียรติในพิธีสวนสนามและกระทำสัตย์ปฏิญาณตนต่อธงชัยเฉลิมพล ประจำปี 2569 และพิธีวางดอกไม้แสดงความอาลัยแด่ทหารกล้า 42 นายที่เสียชีวิตจากเหตุการณ์ชายแดนไทย-กัมพูชา เนื่องในวันยุทธหัตถีของสมเด็จพระนเรศวรและวันกองทัพไทย วันที่ 18 มกราคม ของทุกปี\r\nโดยมี พลโท วีระยุทธ รักศิลป์ แม่ทัพภาคที่ 2 เป็นประธานในพิธี พร้อมด้วย นายอนุพงศ์ สุขสมนิตย์ ผวจ.นครราชสีมา, ทหาร ตำรวจ หัวหน้าส่วนราชการ ข้าราชการ เข้าร่วมพิธี\r\n#นายกหน่อย  #อบจโคราช \r\n#สร้างคนสร้างเศรษฐกิจสร้างเมืองโคราช \r\n#prkoratpao	\N	/uploads/news/5fa71dda-f283-426e-9369-9911b5c4cbf9.webp	2026-01-27 17:00:00	t	0	2026-12-04 08:05:01.712	2026-12-04 08:05:01.712	\N
cmx8p8oqj000qven4p0ukcul7	พสกนิกรและบุคลากรในสังกัดเดินทางเข้าเฝ้ากราบถวายบังคมพระบรมศพ สมเด็จพระนางเจ้าสิริกิติ์ พระบรมราชินีนาถ พระบรมราชชนนีพันปีหลวง และเยี่ยมชมนิทรรศการ	\N	ดร.ยลดา หวังศุภกิจโกศล นายกองค์การบริหารส่วนจังหวัดนครราชสีมา\r\nมอบหมายสำนักปลัด นำพสกนิกรและบุคลากรในสังกัดเดินทางเข้าเฝ้ากราบถวายบังคมพระบรมศพ สมเด็จพระนางเจ้าสิริกิติ์ พระบรมราชินีนาถ พระบรมราชชนนีพันปีหลวง และเยี่ยมชมนิทรรศการ,พระราชกรณียกิจฯ \r\nโดยร่วมเดินทางกับจังหวัดนครราชสีมาที่นำประชาชนจำนวนกว่า 940 คนออกเดินทางจากจังหวัดนครราชสีมา จำนวน 10 อำเภอ ได้แก่ อำเภอเสิงสาง อำเภอปักธงชัย อำเภอวังน้ำเขียว อำเภอปากช่อง อำเภอสีคิ้ว อำเภอสูงเนิน อำเภอด่านขุนทด อำเภอโนนไทย อำเภอโชคชัย  และอำเภอขามทะเลสอ เพื่อกราบถวายบังคมพระบรมศพฯสมเด็จพระนางเจ้าสิริกิติ์ พระบรมราชินีนาถ พระบรมราชชนนีพันปีหลวง"\r\n#โดยจังหวัดนครราชสีมามีกำหนดการเดินทางเข้าเฝ้าฯ จำนวน 4 ครั้ง คือ ครั้งที่ 1 วันที่ 21 พฤศจิกายน 2568 ครั้งที่ 2 วันที่ 10 ธันวาคม 2568 ครั้งที่ 3 วันที่ 29 ธันวาคม 2568 และครั้งที่ 4 วันที่ 17 มกราคม 2569 \r\nซึ่งการเดินทางครั้งที่ 4 เป็นไปด้วยความเรียบร้อย\r\n#สำนักปลัด\r\n#อบจ_นครราชสีมา\r\n#นายกหน่อย\r\n#สร้างคน_สร้างเศรษฐกิจ_สร้างเมืองโคราช	\N	/uploads/news/d704462c-945e-4cf0-9034-618f1b22b70b.webp	2026-01-24 17:00:00	t	0	2026-12-04 08:05:52.315	2026-12-04 08:05:52.315	\N
\.


--
-- Data for Name: NewsImage; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public."NewsImage" (id, "imageUrl", "sortOrder", "newsId") FROM stdin;
cmx8ozb8p0004ven4s8sn0q9j	/uploads/news/1a9b7a88-83ab-473f-914c-09fb3a78f3a4.webp	0	cmx8oybi10000ven4mttv7ksi
cmx8ozb8q0005ven41vgw8sge	/uploads/news/990e234d-15c0-4232-b7fa-2e6989d8bc79.webp	1	cmx8oybi10000ven4mttv7ksi
cmx8ozb8q0006ven4w20b4fnd	/uploads/news/13ef636e-589c-452f-9127-7e7c9e70daa9.webp	2	cmx8oybi10000ven4mttv7ksi
cmx8p2mo30008ven4mooyw0oj	/uploads/news/984bfc61-aa70-4c17-a8b3-5d59d2071ace.webp	0	cmx8p2mo20007ven4ejsrdafe
cmx8p2mo30009ven43k90fcq5	/uploads/news/0750fb1d-f385-414e-b11a-f9ad0d8a8f8c.webp	1	cmx8p2mo20007ven4ejsrdafe
cmx8p2mo3000aven44hvb2ml8	/uploads/news/04a3c0f3-8a53-40bb-b328-6648097b3fba.webp	2	cmx8p2mo20007ven4ejsrdafe
cmx8p43de000cven4gp2ajop9	/uploads/news/21cfb5b9-0ba5-4662-adb0-277011f90060.webp	0	cmx8p43de000bven4v14o3iuy
cmx8p43de000dven41cv4zmiu	/uploads/news/bd41d3cb-82b4-47f2-9f8f-f410f769b8d6.webp	1	cmx8p43de000bven4v14o3iuy
cmx8p43de000even4okfb38ar	/uploads/news/ec4e0d20-30c1-4a3f-9ef7-a44c6f101c73.webp	2	cmx8p43de000bven4v14o3iuy
cmx8p5vvo000jven4txo7yx7g	/uploads/news/245357fd-2ca2-479f-92c1-27196f04e784.webp	0	cmx8p5jle000fven4dx5lval3
cmx8p5vvo000kven4jvzphtqr	/uploads/news/c0804bea-cced-4bb5-83d7-aa58e98d79d6.webp	1	cmx8p5jle000fven4dx5lval3
cmx8p5vvo000lven4qyjz171b	/uploads/news/4684e9a8-b263-4552-8ce9-6d3dc7d69199.webp	2	cmx8p5jle000fven4dx5lval3
cmx8p7low000nven4sy0nbhyb	/uploads/news/5fa71dda-f283-426e-9369-9911b5c4cbf9.webp	0	cmx8p7low000mven4w96d0tnb
cmx8p7low000oven4f70xdzc2	/uploads/news/f1467fc2-d061-4f7b-b8c7-ee845ff492f8.webp	1	cmx8p7low000mven4w96d0tnb
cmx8p7low000pven451suwhxr	/uploads/news/bcb0dc91-03cc-4c52-9db1-ca93d03e26c3.webp	2	cmx8p7low000mven4w96d0tnb
cmx8p8oqj000rven4wrhr0leb	/uploads/news/d704462c-945e-4cf0-9034-618f1b22b70b.webp	0	cmx8p8oqj000qven4p0ukcul7
cmx8p8oqj000sven42377yr32	/uploads/news/d98cf10d-e5df-4676-a403-81981d1b3b6f.webp	1	cmx8p8oqj000qven4p0ukcul7
cmx8p8oqj000tven4xpohkpow	/uploads/news/b2159063-e0e6-47c7-9982-9e006236023a.webp	2	cmx8p8oqj000qven4p0ukcul7
\.


--
-- Data for Name: OnlineSystem; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public."OnlineSystem" (id, name, "nameEn", "iconUrl", "systemUrl", "isActive", "sortOrder", "createdAt", "updatedAt") FROM stdin;
cmx4hzat3000fvescikmbvdga	ระบบกล้อง CCTV อบจ.นครราชสีมา	CCTV System	\N	#	t	0	2026-12-01 09:31:32.344	2026-12-01 09:31:32.344
cmx4hzat4000gveschtfexvp0	ระบบสารบรรณอิเล็กทรอนิกส์	E-Document System	\N	#	t	1	2026-12-01 09:31:32.345	2026-12-01 09:31:32.345
cmx4hzat5000hvescm6b5pyuu	ระบบร้องเรียนร้องทุกข์ออนไลน์	Online Complaint System	\N	#	t	2	2026-12-01 09:31:32.346	2026-12-01 09:31:32.346
cmx4hzat6000ivesclmc3cmhy	ระบบจองห้องประชุม	Meeting Room Booking	\N	#	t	3	2026-12-01 09:31:32.346	2026-12-01 09:31:32.346
\.


--
-- Data for Name: Personnel; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public."Personnel" (id, name, "nameEn", "position", "positionEn", department, "photoUrl", "isLead", "isActive", "sortOrder", "createdAt", "updatedAt", "structureTitle", "structureTitleEn", "structureImageUrl") FROM stdin;
cmx8n9zcg0003vensirolaogt	นายสุภกิจ พรหมลา	\N	หัวหน้าฝ่ายประสานงานองค์กรปกครองท้องถิ่น	\N	หัวหน้าฝ่ายต่างๆ	/uploads/personnel/c34fb748-a39b-43ae-84c5-7d536a5a3385.webp	f	t	0	2026-12-04 07:10:53.489	2026-12-08 02:43:13.171	โครงสร้างฝ่ายประสานงานองค์กรปกครองท้องถิ่น	\N	\N
cmx8n6lye0001vens564heywx	นางลัดดาวัลย์ ญาณอุบล	\N	หัวหน้าฝ่ายนิติการ	\N	หัวหน้าฝ่ายต่างๆ	/uploads/personnel/ac77a7e0-0884-490a-915b-6c7e9f5ce232.webp	f	t	0	2026-12-04 07:08:16.167	2026-12-08 02:43:25.579	โครงสร้างฝ่ายนิติการ	\N	\N
cmx4hzatd000nvescq8ggbw62	นางบุญสุดา แก้วกระจาย	\N	หัวหน้าสำนักปลัดองค์การบริหารส่วนจังหวัด	\N	ผู้บริหาร	/uploads/personnel/436a1979-bd76-4afb-8f4e-8fb3285cd1b6.webp	t	t	1	2026-12-01 09:31:32.354	2026-12-04 08:17:45.149	\N	\N	\N
cmx8n9hpb0002vensrf0uw5dy	นางสาวอังศุมาลี ศรีสุนนท์	\N	หัวหน้าฝ่ายส่งเสริมการท่องเที่ยว	\N	หัวหน้าฝ่ายต่างๆ	/uploads/personnel/30f91f92-bd3b-413a-b370-bfb5c910af86.webp	f	t	0	2026-12-04 07:10:30.623	2026-12-08 02:43:43.084	โครงสร้างฝ่ายส่งเสริมการท่องเที่ยว	\N	\N
cmx8n3vxn0000vensafbl7yah	นางอมลรชา ศรีเนตรกูล	\N	หัวหน้าฝ่ายอำนวยการ	\N	หัวหน้าฝ่ายต่างๆ	/uploads/personnel/132d9d08-75c2-44f6-8e33-ea6d9d2f4fec.webp	f	t	0	2026-12-04 07:06:09.131	2026-12-08 02:42:16.804	โครงสร้างฝ่ายอำนวยการ	\N	\N
cmx8nbyf10004vensphi3rzhr	นางสาวกิรษา คลองโป่งเกตุวรา	\N	หัวหน้าฝ่ายป้องกันและบรรเทาสาธารณภัย	\N	หัวหน้าฝ่ายต่างๆ	/uploads/personnel/ef71b7c0-53f3-46b9-84f4-e43379b3e62c.webp	f	t	0	2026-12-04 07:12:25.598	2026-12-08 02:42:57.811	โครงสร้างฝ่ายป้องกันและบรรเทาสาธารณภัย	\N	\N
\.


--
-- Data for Name: Popup; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public."Popup" (id, title, "imageUrl", "linkUrl", "isEnabled", "startAt", "endAt", "createdAt", "updatedAt", "titleEn", "linkNewTab", "showOn", frequency, "sortOrder") FROM stdin;
cmx8e4aht0000ve20cxsrwb4v	\N	/uploads/popup/c99020aa-af41-455e-8749-3f66ba409bfa.webp	\N	t	\N	\N	2026-12-04 02:54:31.457	2026-12-04 03:19:12.934	\N	t	home	session	0
\.


--
-- Data for Name: SiteSetting; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public."SiteSetting" (id, "siteName", "siteNameEn", description, "logoUrl", "faviconUrl", theme, "primaryColor", address, phone, email, "facebookUrl", "mapEmbedUrl", "updatedAt", "footerCredit", "officeHours", "privacyPolicy", stats, "termsOfService", "descriptionEn", "headerImageUrl", "defaultLang", "langSwitcher", "addressEn", "officeHoursEn", "footerCreditEn") FROM stdin;
cmx4h9oxd0001ve8kqiz6kt3n	สำนักปลัดองค์การบริหารส่วนจังหวัดนครราชสีมา	Office of the Secretary, Nakhon Ratchasima PAO	เว็บไซต์สำนักปลัดองค์การบริหารส่วนจังหวัดนครราชสีมา (จำลองเพื่อการเรียนรู้)	/uploads/settings/dc465b7d-3905-44a8-8647-95c62f698307.webp	\N	slate	#07f2ee	ถนนกำแหงสงคราม ตำบลในเมือง อำเภอเมือง จังหวัดนครราชสีมา 30000	044 247 605	saraban@koratpao.go.th	https://www.facebook.com/profile.php?id=100064620946368	https://www.google.com/maps/embed?pb=!1m14!1m8!1m3!1d2725.4488028701985!2d102.0953331565949!3d14.972337993843277!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x31194de8875d63b5%3A0xbc5f64c3ac449cbf!2z4Liq4Liz4LiZ4Lix4LiB4LiB4Liy4Lij4Lio4Li24LiB4Lip4Liy4LivIOC4reC4muC4iC7guJnguITguKPguKPguLLguIrguKrguLXguKHguLI!5e0!3m2!1sth!2sth!4v1796197969936!5m2!1sth!2sth	2026-12-09 02:33:25.076	\N	จันทร์ – ศุกร์ เวลา 08:30 – 16:30 น. (เว้นวันหยุดราชการ)	\N	[{"label": "ฝ่ายบริหารงาน", "value": "6"}, {"label": "บริการออนไลน์", "value": "24/7"}, {"label": "อำเภอ", "value": "32"}, {"label": "โรงเรียนในสังกัด", "value": "58"}]	\N	\N	/uploads/settings/3d02ee0e-4f72-4365-b213-c4048731b4b7.webp	th	t	\N	\N	\N
\.


--
-- Data for Name: StructureMember; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public."StructureMember" (id, "personnelId", name, "nameEn", "position", "positionEn", "photoUrl", level, "sortOrder", "createdAt", "updatedAt", section, "sectionEn") FROM stdin;
cmxe3kc190001ve08aowj15ig	cmx8n9hpb0002vensrf0uw5dy	นางสาวอังศุมาลี ศรีสุนนท์	\N	หัวหน้าฝ่ายส่งเสริมการท่องเที่ยว	\N	/uploads/personnel/40e5a94b-857e-47af-8f44-d9f756bd2420.webp	1	0	2026-12-08 02:45:41.229	2026-12-08 02:45:41.229	\N	\N
cmxe3p5ff0003ve08qe919g4s	cmx8n9hpb0002vensrf0uw5dy	นางสาวอมรรัตน์ ศรีแก้ว	\N	นักจัดการงานทั่วไปชำนาญการ	\N	\N	2	0	2026-12-08 02:49:25.947	2026-12-08 03:04:21.301	งานบริหารงานทั่วไป	\N
cmxe3qqep0005ve08c51ady11	cmx8n9hpb0002vensrf0uw5dy	นางสาวอุมาภรณ์ กิ่งโพธิ์	\N	นักวิชาการทั้วไปปฏิบัติการ	\N	\N	2	0	2026-12-08 02:50:39.793	2026-12-08 03:04:38.275	งานบริหารงานทั่วไป	\N
cmxe4d2mk0001vew4lr1vb3t9	cmx8n9hpb0002vensrf0uw5dy	สิบโทหญิงจาฏพัจน์ ศรีวิเศษ	\N	เจ้าพนักงานธุรการปฏิบัตงาน	\N	\N	2	0	2026-12-08 03:08:02.06	2026-12-08 03:08:02.06	งานบริหารงานทั่วไป	\N
cmxe4frhi0003vew45i65dqu0	cmx8n9hpb0002vensrf0uw5dy	นางสาวนิโลบล บุญบุตร	\N	ผู้ช่วยนักจัดการงานทั่วไป	\N	\N	2	0	2026-12-08 03:10:07.59	2026-12-08 03:10:07.59	งานบริหารงานทั่วไป	\N
cmxe4lbqd0005vew47c74toi6	cmx8n9hpb0002vensrf0uw5dy	นายเอกลักษณ์ จินากูล	\N	ผู้ช่วยนักจัดการงานทั่วไป(ช่วยราชการ สำนักการข่าง)	\N	\N	2	0	2026-12-08 03:14:27.11	2026-12-08 03:15:19.045	งานบริหารงานทั่วไป	\N
cmxe4of4b0007vew4x6qpsjqm	cmx8n9hpb0002vensrf0uw5dy	นางสมพร โลมโคกสูง	\N	พนักงานทั่วไป(ช่วยราชการฝ่ายประชามสัมพันธ์)	\N	\N	2	0	2026-12-08 03:16:51.467	2026-12-08 03:16:51.467	งานบริหารงานทั่วไป	\N
cmxe4rmyh0009vew4auns2cf8	cmx8n9hpb0002vensrf0uw5dy	นายสาวสุธีรัตน์ อินนา	\N	พนักงานจ้างทั่วไป	\N	\N	2	0	2026-12-08 03:19:21.593	2026-12-08 03:19:21.593	งานบริหารงานทั่วไป	\N
cmxe4uwx4000bvew42zag0el5	cmx8n9hpb0002vensrf0uw5dy	นางสาวชุติกาญจน์ จงปลูกกลาง	\N	พนักงานจ้างทั่วไป	\N	\N	2	0	2026-12-08 03:21:54.472	2026-12-08 03:21:54.472	งานบริหารงานทั่วไป	\N
cmxe5umxw000dvew4hwog7ozx	cmx8n9hpb0002vensrf0uw5dy	นางสาวปรมาภรณ์ หมายเงา	\N	พนักงานจ้างทั่วไป	\N	\N	2	0	2026-12-08 03:49:41.156	2026-12-08 03:49:41.156	งานบริหารงานทั่วไป	\N
cmxe5vn9c000fvew43uzwa3a5	cmx8n9hpb0002vensrf0uw5dy	นางอรอนงค์ หร่างขุนทด	\N	พนักงานจ้างทั่วไป	\N	\N	2	0	2026-12-08 03:50:28.225	2026-12-08 03:50:28.225	งานบริหารงานทั่วไป	\N
cmxe5zqao000hvew4ic5nrosx	cmx8n9hpb0002vensrf0uw5dy	นางสาวอรุนณี ประภาสโนบล	\N	เจ้าพนักงานส่งเสริ่มการท่องเที่ยวชำนาญงาน	\N	\N	2	0	2026-12-08 03:53:38.784	2026-12-08 03:53:38.784	งานส่งเสริมการท่องเที่ยว	\N
cmxe62kop000jvew4n2ibhca7	cmx8n9hpb0002vensrf0uw5dy	นางสาวอังศุมาริน พรหมพันธ์ใจ	\N	ผู้ช่วยนักพัฒนาการท่องเที่ยว	\N	\N	2	0	2026-12-08 03:55:51.481	2026-12-08 03:55:51.481	งานส่งเสริมการท่องเที่ยว	\N
cmxe63zvh000lvew4yono3c0z	cmx8n9hpb0002vensrf0uw5dy	นางสาวเจษจิรา พืชทางหลาง	\N	ผู้ช่วยนักพัฒนาการท่องเที่ยว	\N	\N	2	0	2026-12-08 03:56:57.822	2026-12-08 03:56:57.822	งานส่งเสริมการท่องเที่ยว	\N
cmxe66ydp000nvew4wbmsy7v4	cmx8n9hpb0002vensrf0uw5dy	นางสาวปานรวี เครือวีระ	\N	ผู้ช่วยนักพัฒนาการท่องเที่ยว (ช่วยราชการฝ่ายประชาสัมพันธ์)	\N	\N	2	0	2026-12-08 03:59:15.853	2026-12-08 03:59:15.853	งานส่งเสริมการท่องเที่ยว	\N
cmxe68y7d000pvew4hw0omf7c	cmx8n9hpb0002vensrf0uw5dy	นางสาวปราณี ยิ่งจงหอ	\N	ผู้ช่วยเจ้าพนักงานส่งเสริมการท่องเที่ยว	\N	\N	2	0	2026-12-08 04:00:48.937	2026-12-08 04:00:48.937	งานส่งเสริมการท่องเที่ยว	\N
cmxe69y1d000rvew4pma8lyf0	cmx8n9hpb0002vensrf0uw5dy	นายสุรพงษ์ ปลั่งกลาง	\N	พนักงานจ้างทั่วไป	\N	\N	2	0	2026-12-08 04:01:35.377	2026-12-08 04:01:35.377	งานส่งเสริมการท่องเที่ยว	\N
cmxe6comf000tvew4i1mjepg7	cmx8n9hpb0002vensrf0uw5dy	นายเอกมงคล นิลกำแหง	\N	พนักงานจ้างทั่วไป (ฝ่ายประสานงาน ฯ ช่วยราชการฝ่ายส่งเสริมการท่องเที่ยว)	\N	\N	2	0	2026-12-08 04:03:43.143	2026-12-08 04:03:43.143	งานส่งเสริมการท่องเที่ยว	\N
cmxe6z3j50013vew44lze0av0	cmx8n3vxn0000vensafbl7yah	นางสาวธกร พงศ์ก้อนคำ	\N	เจ้าพนักงานพัสดุชำนาญงาน	\N	\N	2	0	2026-12-08 04:21:08.897	2026-12-08 04:21:08.897	งานสำนักปลัดองค์การบริหารส่วนจังหวัด	\N
cmxe6jvio000vvew4lqc9t6aj	cmx8n3vxn0000vensafbl7yah	นางอมลรชา ศรีเนตรกูล	\N	หัวหน้าฝ่ายอำนวยการ	\N	/uploads/personnel/9db3a4f0-3a19-4e9b-a02b-e370fbc5f0d3.webp	1	0	2026-12-08 04:09:18.672	2026-12-08 04:14:10.771	\N	\N
cmxe6vrh3000zvew40fxjnw2r	cmx8n3vxn0000vensafbl7yah	นางปริษา ภิญโญนนทกุล	\N	นักจัดการงานทั่วไปชำนาญการ	\N	\N	2	0	2026-12-08 04:18:33.303	2026-12-08 04:18:33.303	งานสำนักปลัดองค์การบริหารส่วนจังหวัด	\N
cmxe6xs330011vew4p4kz6udn	cmx8n3vxn0000vensafbl7yah	นางธิดารัตน์ แก้วเกษมชาญชัย	\N	เจ้าพนักงานธุรการปฏิบัตงาน	\N	\N	2	0	2026-12-08 04:20:07.408	2026-12-08 04:22:29.333	งานสำนักปลัดองค์การบริหารส่วนจังหวัด	\N
cmxe728xe0015vew44ho8s7ji	cmx8n3vxn0000vensafbl7yah	นางสาวนฤมล ยิ้มไพบูลย์	\N	นักจัดการงานทั่วไปชำนาญการ	\N	\N	2	0	2026-12-08 04:23:35.858	2026-12-08 04:23:35.858	งานสำนักปลัดองค์การบริหารส่วนจังหวัด	\N
cmxe73kzi0017vew47hgj0ck1	cmx8n3vxn0000vensafbl7yah	นางสาวดวงฤดี ดีขุนทด	\N	เจ้าพนักงานธุรการปฏิบัตงาน	\N	\N	2	0	2026-12-08 04:24:38.142	2026-12-08 04:24:38.142	งานสำนักปลัดองค์การบริหารส่วนจังหวัด	\N
cmxe75ljf0019vew4ebr30f7q	cmx8n3vxn0000vensafbl7yah	นางสาวสุวัลยา แจ่มนิลพิพัฒน์	\N	เจ้าพนักงานธุรการปฏิบัตงาน	\N	\N	2	0	2026-12-08 04:26:12.172	2026-12-08 04:26:12.172	งานสำนักปลัดองค์การบริหารส่วนจังหวัด	\N
cmxe77891001bvew4o0ecr46v	cmx8n3vxn0000vensafbl7yah	นางสาวปริดา อินทร์หอม	\N	เจ้าพนักงานธุรการปฏิบัตงาน	\N	\N	2	0	2026-12-08 04:27:28.261	2026-12-08 04:27:28.261	งานสำนักปลัดองค์การบริหารส่วนจังหวัด	\N
cmxe7bqqz001dvew4kjnrx1tu	cmx8n3vxn0000vensafbl7yah	นางสาวสุดารัตน์ ส่งพุ่ม	\N	ผู้ช่วยนักจัดการงานทั่วไป	\N	\N	2	0	2026-12-08 04:30:58.859	2026-12-08 04:30:58.859	งานสำนักปลัดองค์การบริหารส่วนจังหวัด	\N
cmxe7dysv001fvew4nxwmfsdi	cmx8n3vxn0000vensafbl7yah	นางสาวปรีดาภรณ์ สวรรณทา	\N	ผู้ช่วยเจ้าพนักงานธุรการ	\N	\N	2	0	2026-12-08 04:32:42.607	2026-12-08 04:32:42.607	งานสำนักปลัดองค์การบริหารส่วนจังหวัด	\N
cmxe7fhsp001hvew47a8isibv	cmx8n3vxn0000vensafbl7yah	นางสาวศภัคชญา คณะศรี	\N	ผู้ช่วยเจ้าพนักงานธุรการ	\N	\N	2	0	2026-12-08 04:33:53.881	2026-12-08 04:33:53.881	งานสำนักปลัดองค์การบริหารส่วนจังหวัด	\N
cmxebg4ph001jvew45wvhc62x	cmx8n3vxn0000vensafbl7yah	นางสาววิไลรัตน์ คำลาย	\N	ผู้ช่วยเจ้าพนักงานธุรการ	\N	\N	2	0	2026-12-08 06:26:22.037	2026-12-08 06:26:22.037	งานสำนักปลัดองค์การบริหารส่วนจังหวัด	\N
cmxebhbzd001lvew448ndrjsx	cmx8n3vxn0000vensafbl7yah	นายจักรชัย แพเกาะ	\N	พนักงานขับรถยนต์	\N	\N	2	0	2026-12-08 06:27:18.122	2026-12-08 06:27:18.122	งานสำนักปลัดองค์การบริหารส่วนจังหวัด	\N
cmxebi9pi001nvew4ru4zvjft	cmx8n3vxn0000vensafbl7yah	นางสาวมินตรา แช่ปั๊ง	\N	พนักงานจ้างทั่วไป	\N	\N	2	0	2026-12-08 06:28:01.831	2026-12-08 06:28:01.831	งานสำนักปลัดองค์การบริหารส่วนจังหวัด	\N
cmxebjfg3001pvew4q8unr58e	cmx8n3vxn0000vensafbl7yah	นางสาวกัลยาณี จงบวกกลาง	\N	พนักงานจ้างทั่วไป	\N	\N	2	0	2026-12-08 06:28:55.924	2026-12-08 06:28:55.924	งานสำนักปลัดองค์การบริหารส่วนจังหวัด	\N
cmxebkh86001rvew450duntt5	cmx8n3vxn0000vensafbl7yah	นางสาวพรพรรณ พลคำมาก	\N	พนักงานจ้างทั่วไป	\N	\N	2	0	2026-12-08 06:29:44.886	2026-12-08 06:29:44.886	งานสำนักปลัดองค์การบริหารส่วนจังหวัด	\N
cmxebm2mw001tvew4ypy1wqlu	cmx8n3vxn0000vensafbl7yah	นางสาวชญานัตยื เลี้ยงสมบูรณ์	\N	ผู้ช่วยนักจัดการงานทั่วไป	\N	\N	2	0	2026-12-08 06:30:59.288	2026-12-08 06:30:59.288	งานสำนักปลัดองค์การบริหารส่วนจังหวัด	\N
cmxe6tlwk000xvew4iwd8ecnh	cmx8n3vxn0000vensafbl7yah	นางสาวณัทนริทร์  ใจแก้ว	\N	นักจัดการงานทั่วไปชำนาญการ	\N	\N	2	0	2026-12-08 04:16:52.772	2026-12-08 06:31:36.995	งานสำนักปลัดองค์การบริหารส่วนจังหวัด	\N
cmxecwctd002fvew4f97uskzx	cmx8nbyf10004vensphi3rzhr	นายเชาวรัตน์ ศรีบัวพันธ์	\N	เจ้าพนักงานป้องกันและบรรเทาสาธารณภัยชำนาญงาน	\N	/uploads/personnel/2bc5b343-403f-47c4-9103-6ed09953642b.webp	2	0	2026-12-08 07:06:58.657	2026-12-08 07:51:37.71	งานป้องกันและบรรเทาสาธารณภัย	\N
cmxec8npp001vvew4amm5z0un	cmx8nbyf10004vensphi3rzhr	นางสาวกิรษา คลองโป่งเกตุวรา	\N	หัวหน้าฝ่ายป้องกันและบรรเทาสาธารณภัย	\N	/uploads/personnel/453954ae-5a15-4ba6-8470-59ce069a9d7e.webp	1	0	2026-12-08 06:48:33.037	2026-12-08 07:44:07.18	\N	\N
cmxecajy8001xvew43guuqtaq	cmx8nbyf10004vensphi3rzhr	นางสาวพีรันทนา ชาวนาภรณ์	\N	นักจัดการงานทั่วไปชำนาญการ	\N	/uploads/personnel/98cd9c7b-0dc9-4955-a2cf-89150bccc83e.webp	2	0	2026-12-08 06:50:01.472	2026-12-08 07:45:36.621	งานบริหารงานทั่วไป	\N
cmxece6020021vew41t0pb89n	cmx8nbyf10004vensphi3rzhr	นางสาวณัฐจีร์ พงษ์สุวรรณ	\N	เจ้าพนักงานธุรการชำนาญงาน	\N	/uploads/personnel/4caed912-62e6-45a0-8717-72b958dbbec5.webp	3	0	2026-12-08 06:52:50.018	2026-12-08 07:59:35.137	งานบริหารงานทั่วไป	\N
cmxeccbe4001zvew49b0cp313	cmx8nbyf10004vensphi3rzhr	นางธัณยภัทร์ ไชยภัทรานนท์	\N	เจ้าพนักงานธุรการปฏิบัตงาน	\N	/uploads/personnel/669db705-ef5b-4abd-859e-338edbbe7bee.webp	3	0	2026-12-08 06:51:23.693	2026-12-08 07:59:27.695	งานบริหารงานทั่วไป	\N
cmxeckaqs0025vew4r5zitfqu	cmx8nbyf10004vensphi3rzhr	นางสาวสุกัญญา กวดนอก	\N	ผู้ช่วยนักพัฒนาชุมชน	\N	/uploads/personnel/9c89681e-76f0-4d68-9897-556b18dc2fae.webp	4	0	2026-12-08 06:57:36.1	2026-12-08 07:59:55.072	งานบริหารงานทั่วไป	\N
cmxecofyj0029vew40u27q6ah	cmx8nbyf10004vensphi3rzhr	นายพชร อรรถวัชระธาดา	\N	นักจัดการงานทั่วไปชำนาญการ	\N	/uploads/personnel/a3aa5988-96e5-426e-b881-43eb8c05e3f2.webp	2	0	2026-12-08 07:00:49.484	2026-12-08 07:50:10.404	งานป้องกันและบรรเทาสาธารณภัย	\N
cmxecruit002dvew419xn8j2e	cmx8nbyf10004vensphi3rzhr	นายพีรภัทร ปองนาน	\N	นักป้องกันและบรรเทาสาธารณภัยปฏิบัติการ	\N	/uploads/personnel/88158780-3ed2-4f12-a59d-a91def87d75b.webp	2	0	2026-12-08 07:03:28.325	2026-12-08 07:51:09.743	งานป้องกันและบรรเทาสาธารณภัย	\N
cmxeclt6u0027vew4s52wauz7	cmx8nbyf10004vensphi3rzhr	นางสาวศิริวรรณ พุฒนอก	\N	คนงาน (ช่วยปฏิบัติงาน หน้าห้องปลัดฯ)	\N	/uploads/personnel/e6d5816e-a7a5-4ed7-8c57-22f8564d16da.webp	5	0	2026-12-08 06:58:46.662	2026-12-08 08:00:00.853	งานบริหารงานทั่วไป	\N
cmxee285a0033vew4vqwck2nr	cmx8nbyf10004vensphi3rzhr	นางสาวสุทธิดา ยศสูงเนิน	\N	ผู้ช่วยจัดการงานทั่วไป(ช่วยปฏิบัติงาน กองสาธารณสุข)	\N	/uploads/personnel/dd4457ae-8e42-4715-af66-452a8347317c.webp	2	0	2026-12-08 07:39:32.158	2026-12-08 07:57:11.25	งานสงเคราะห์และฟื้นฟูผู้ประสบภัย	\N
cmxecpwwe002bvew4xxcru0vp	cmx8nbyf10004vensphi3rzhr	นายอนุชิต พิมพ์ปรุ	\N	นักวิชาการคอมพิวเตอร์ชำนาญการ	\N	/uploads/personnel/f084d3f3-703b-4447-89b4-600dd5ca89cc.webp	2	0	2026-12-08 07:01:58.094	2026-12-08 07:50:26.434	งานป้องกันและบรรเทาสาธารณภัย	\N
cmxecyats002hvew4s79376n9	cmx8nbyf10004vensphi3rzhr	นางวนิดา หวังแอบกลาง	\N	เจ้าพนักงานธุรการชำนาญงาน	\N	/uploads/personnel/23c11b5b-d46f-4d29-a959-87fc3bb33cc2.webp	2	0	2026-12-08 07:08:29.392	2026-12-08 07:51:57.958	งานป้องกันและบรรเทาสาธารณภัย	\N
cmxed0zok002jvew48e5qlda5	cmx8nbyf10004vensphi3rzhr	นายชัยเชษฐ์ เคชทะเล	\N	เจ้าพนักงานป้องกันและบรรเทาสาธารณภัยปฏิบัติงาน	\N	/uploads/personnel/8768f15b-40e3-4b54-bb4e-ba28593e8ff6.webp	2	0	2026-12-08 07:10:34.916	2026-12-08 07:52:45.254	งานป้องกันและบรรเทาสาธารณภัย	\N
cmxed2zjd002lvew4wrm7qkwf	cmx8nbyf10004vensphi3rzhr	นายเดโช ศรีทานนท์	\N	ผู้ช่วยเจาพนักงานป้องกันฯ	\N	/uploads/personnel/1e1c7553-e1cc-442d-8c22-46d13cbe01ca.webp	2	0	2026-12-08 07:12:08.041	2026-12-08 07:54:04.973	งานป้องกันและบรรเทาสาธารณภัย	\N
cmxed4i3v002nvew4bddvkswf	cmx8nbyf10004vensphi3rzhr	นายศักดิ์ชาย แต้วกระโทก	\N	ผู้ช่วยเจ้าพนักงานป้องกันฯ	\N	/uploads/personnel/139d5c3c-73f0-45f2-b895-7ef51393eee8.webp	2	0	2026-12-08 07:13:18.763	2026-12-08 07:54:23.908	งานป้องกันและบรรเทาสาธารณภัย	\N
cmxed5x2i002pvew4caesf2yu	cmx8nbyf10004vensphi3rzhr	นายมินิศร หม๋อมกลาง	\N	ผู้ช่วยเจ้าพนักงานป้องกันฯ	\N	/uploads/personnel/d27b7499-4650-4fea-8893-5d0b7036566b.webp	2	0	2026-12-08 07:14:24.81	2026-12-08 07:54:50.266	งานป้องกันและบรรเทาสาธารณภัย	\N
cmxed70ue002rvew468dd0k2c	cmx8nbyf10004vensphi3rzhr	นางสาวกัญญาภัค บุญประกอบ	\N	ผู้ช่วยเจ้าพนักงานธุรการ	\N	/uploads/personnel/e0d4c01a-3aa7-4d66-8819-27aa6dbb2613.webp	2	0	2026-12-08 07:15:16.358	2026-12-08 07:55:15.143	งานป้องกันและบรรเทาสาธารณภัย	\N
cmxed8xj0002tvew4q1kijbh2	cmx8nbyf10004vensphi3rzhr	นายสุวัตน์ พรมพยอม	\N	พนักงานขับรถยนต์ (ช่วยปฏิบัติงาน หน้าห้องรองปลัดฯ)	\N	/uploads/personnel/39a0f445-59d3-4d84-b383-55e492eb0e3d.webp	2	0	2026-12-08 07:16:45.372	2026-12-08 07:55:34.025	งานป้องกันและบรรเทาสาธารณภัย	\N
cmxedahma002vvew4szkgs62e	cmx8nbyf10004vensphi3rzhr	นายเฉลียว พระเสมา	\N	พนักงานขับเครื่องจักรกลขนาดเบา	\N	/uploads/personnel/ef916e22-b18b-462b-8fcc-8444119f398f.webp	2	0	2026-12-08 07:17:58.066	2026-12-08 07:55:52.429	งานป้องกันและบรรเทาสาธารณภัย	\N
cmxedc6di002xvew4ld37t1i5	cmx8nbyf10004vensphi3rzhr	นายวิรุศ ทับนิล	\N	พนักงานขับรถยนต์ (กองสาธารณสุข ช่วยปฏิบัติงาน)	\N	/uploads/personnel/d0741037-d696-44bc-a5a7-1ba97a6c1b27.webp	2	0	2026-12-08 07:19:16.806	2026-12-08 07:56:09.489	งานป้องกันและบรรเทาสาธารณภัย	\N
cmxedeupx002zvew4wm346y0f	cmx8nbyf10004vensphi3rzhr	นางสาวสุธิวรรณ หวัดชนกำปัง	\N	นักจัดการงานทั่วไปชำนาญการ (ช่วยราชการ หน้าห้องรองปลัด)	\N	/uploads/personnel/4aae259a-d63e-44c7-a862-784c84e2be2e.webp	2	0	2026-12-08 07:21:21.669	2026-12-08 07:56:33.266	งานสงเคราะห์และฟื้นฟูผู้ประสบภัย	\N
cmxedgqxb0031vew4tm7gws21	cmx8nbyf10004vensphi3rzhr	นายชิษณุพงษ์ ทองมี	\N	ผู้ช่วยนักจัดการงานทั่วไป(ช่วยปฏิบัติงาน กองสาธารณสุข)	\N	/uploads/personnel/2a1b0bb8-d2e4-4b1f-95a9-65f85db49333.webp	2	0	2026-12-08 07:22:50.063	2026-12-08 07:56:50.969	งานสงเคราะห์และฟื้นฟูผู้ประสบภัย	\N
cmxee4kfe0035vew46npti3n6	cmx8nbyf10004vensphi3rzhr	นายอาทิตย์ ชิตโคกสูง	\N	ผู้ช่วยนักพัฒนาชุมชน (ฝ่ายประสานงานฯ ช่วยปฏิบัติงาน)	\N	/uploads/personnel/d78072e6-347d-4d5a-9ca3-47e45d286558.webp	2	0	2026-12-08 07:41:21.387	2026-12-08 07:57:51.789	งานสงเคราะห์และฟื้นฟูผู้ประสบภัย	\N
cmxee6r8z0037vew417nnojkw	cmx8nbyf10004vensphi3rzhr	นายเธียรวิชัยญ์ จตุพัฒดีชุมพล	\N	ผู็ช่วยนักวิชาพัฒนาชุมชน (ฝ่ายประสานงานฯ ช่วยปฏิบัติงาน)	\N	/uploads/personnel/bf00b706-242d-43d6-ad64-aa608bec330a.webp	2	0	2026-12-08 07:43:03.54	2026-12-08 07:58:16.557	งานสงเคราะห์และฟื้นฟูผู้ประสบภัย	\N
cmxecifdd0023vew4747x7cq5	cmx8nbyf10004vensphi3rzhr	นายชวัลวิชญ์ มาลัยเปีย	\N	เจ้าพนักงานธุรการปฏิบัตงาน	\N	/uploads/personnel/9baa7e8a-e601-476d-abee-bfc30d3332f2.webp	3	0	2026-12-08 06:56:08.785	2026-12-08 07:59:43.143	งานบริหารงานทั่วไป	\N
\.


--
-- Data for Name: _prisma_migrations; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public._prisma_migrations (id, checksum, finished_at, migration_name, logs, rolled_back_at, started_at, applied_steps_count) FROM stdin;
b4a70821-cc22-4aa4-ba22-7e207ddfc442	288b0344d9667e1120b11fb04e178d86a9aa30f5d900902cacb539be3d2f28f4	2026-12-01 16:10:21.702111+07	20261201091021_init	\N	\N	2026-12-01 16:10:21.486288+07	1
274ddb56-1a10-4038-baf9-8be665e0a2a6	bcb026f490794ef99fc5daf453435193d374e9db835a0e94e4a62a1927aff11f	2026-12-03 09:32:20.270993+07	20261203023142_news_images	\N	\N	2026-12-03 09:32:20.253611+07	1
270736af-d9ce-427f-b3f9-d24900cd942b	db6c0a45dc78be921411511b926cc7c4d9f09de1ccb94dbf44c560c6255a8568	2026-12-03 09:57:54.87806+07	20261203060000_user_username	\N	\N	2026-12-03 09:57:54.850965+07	1
002ebbb7-456b-42b7-b8af-567c821308d6	d530ce6fafb7927e29c528d1c0d26d9d3294f3a3da5daaba938d02ac0412256c	2026-12-03 10:19:54.002077+07	20261203080000_site_extras	\N	\N	2026-12-03 10:19:53.995637+07	1
82d9f83e-5315-46e5-9fc6-020f587ae887	cb5791ab697e252c93b9bc31cef567084d5bbca215aaf572582ae74acbe29f83	2026-12-03 14:24:42.291601+07	20261203120000_theme_lang	\N	\N	2026-12-03 14:24:42.273087+07	1
14d4cbca-f102-4dc5-8fda-5aa63ba8262a	b790ba0e6332db922fcd95633f611bca62a3e33f56d1c1116420f68bfc40b8a7	2026-12-04 09:39:27.767421+07	20261204090000_popup_options	\N	\N	2026-12-04 09:39:27.741927+07	1
a35cf9e2-4cc0-482b-90c0-a7517e20d8f6	7422e97dea98303fbd5af210a4277989e846dcaac8b55890c4ffd01f54740add	2026-12-04 14:26:42.764392+07	20261204150000_org_chart	\N	\N	2026-12-04 14:26:42.740563+07	1
2c712901-f8af-4169-ad4d-c94b0a78c1e3	f35f1c01c66099210db88530ec3a8b72fef4268546e32d91da04545c62a51a2f	2026-12-04 14:28:40.477394+07	20261204160000_personnel_org_chart	\N	\N	2026-12-04 14:28:40.466322+07	1
c2a6baa1-a243-43e8-a95a-2709cfbeac69	eebd80681c32f837b7ca1ce0cfa43afc07f78b5665ffb17241a9981faae878c9	2026-12-04 14:38:07.081541+07	20261204170000_structure_in_profile	\N	\N	2026-12-04 14:38:07.061907+07	1
b3dc12ce-aa5f-4f0d-8f51-855a328005e3	69f6e0b49d79dfb4b86d66eb2ab0ea3f9ad00c564f54a1986d5b9aca68782856	2026-12-08 09:38:22.498548+07	20261208120000_structure_members	\N	\N	2026-12-08 09:38:22.475763+07	1
80f21278-ce62-41a8-8af8-aa4a9d4ee9c5	ac4c7bf4b3d00d7afc9af287f285416c8bd502256dca4be1f5952254daeb30e7	2026-12-08 10:00:37.703602+07	20261208130000_structure_member_section	\N	\N	2026-12-08 10:00:37.698507+07	1
\.


--
-- Name: ActivityImage ActivityImage_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public."ActivityImage"
    ADD CONSTRAINT "ActivityImage_pkey" PRIMARY KEY (id);


--
-- Name: Activity Activity_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public."Activity"
    ADD CONSTRAINT "Activity_pkey" PRIMARY KEY (id);


--
-- Name: Agency Agency_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public."Agency"
    ADD CONSTRAINT "Agency_pkey" PRIMARY KEY (id);


--
-- Name: Document Document_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public."Document"
    ADD CONSTRAINT "Document_pkey" PRIMARY KEY (id);


--
-- Name: EService EService_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public."EService"
    ADD CONSTRAINT "EService_pkey" PRIMARY KEY (id);


--
-- Name: MenuItem MenuItem_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public."MenuItem"
    ADD CONSTRAINT "MenuItem_pkey" PRIMARY KEY (id);


--
-- Name: NewsImage NewsImage_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public."NewsImage"
    ADD CONSTRAINT "NewsImage_pkey" PRIMARY KEY (id);


--
-- Name: News News_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public."News"
    ADD CONSTRAINT "News_pkey" PRIMARY KEY (id);


--
-- Name: OnlineSystem OnlineSystem_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public."OnlineSystem"
    ADD CONSTRAINT "OnlineSystem_pkey" PRIMARY KEY (id);


--
-- Name: Personnel Personnel_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public."Personnel"
    ADD CONSTRAINT "Personnel_pkey" PRIMARY KEY (id);


--
-- Name: Popup Popup_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public."Popup"
    ADD CONSTRAINT "Popup_pkey" PRIMARY KEY (id);


--
-- Name: SiteSetting SiteSetting_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public."SiteSetting"
    ADD CONSTRAINT "SiteSetting_pkey" PRIMARY KEY (id);


--
-- Name: StructureMember StructureMember_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public."StructureMember"
    ADD CONSTRAINT "StructureMember_pkey" PRIMARY KEY (id);


--
-- Name: User User_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public."User"
    ADD CONSTRAINT "User_pkey" PRIMARY KEY (id);


--
-- Name: _prisma_migrations _prisma_migrations_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public._prisma_migrations
    ADD CONSTRAINT _prisma_migrations_pkey PRIMARY KEY (id);


--
-- Name: Activity_isActive_eventDate_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "Activity_isActive_eventDate_idx" ON public."Activity" USING btree ("isActive", "eventDate");


--
-- Name: Agency_isActive_sortOrder_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "Agency_isActive_sortOrder_idx" ON public."Agency" USING btree ("isActive", "sortOrder");


--
-- Name: Document_isActive_category_publishedAt_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "Document_isActive_category_publishedAt_idx" ON public."Document" USING btree ("isActive", category, "publishedAt");


--
-- Name: EService_isActive_sortOrder_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "EService_isActive_sortOrder_idx" ON public."EService" USING btree ("isActive", "sortOrder");


--
-- Name: NewsImage_newsId_sortOrder_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "NewsImage_newsId_sortOrder_idx" ON public."NewsImage" USING btree ("newsId", "sortOrder");


--
-- Name: News_isActive_publishedAt_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "News_isActive_publishedAt_idx" ON public."News" USING btree ("isActive", "publishedAt");


--
-- Name: OnlineSystem_isActive_sortOrder_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "OnlineSystem_isActive_sortOrder_idx" ON public."OnlineSystem" USING btree ("isActive", "sortOrder");


--
-- Name: Personnel_isActive_department_sortOrder_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "Personnel_isActive_department_sortOrder_idx" ON public."Personnel" USING btree ("isActive", department, "sortOrder");


--
-- Name: Popup_isEnabled_sortOrder_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "Popup_isEnabled_sortOrder_idx" ON public."Popup" USING btree ("isEnabled", "sortOrder");


--
-- Name: StructureMember_personnelId_level_sortOrder_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "StructureMember_personnelId_level_sortOrder_idx" ON public."StructureMember" USING btree ("personnelId", level, "sortOrder");


--
-- Name: User_email_key; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX "User_email_key" ON public."User" USING btree (email);


--
-- Name: User_username_key; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX "User_username_key" ON public."User" USING btree (username);


--
-- Name: ActivityImage ActivityImage_activityId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public."ActivityImage"
    ADD CONSTRAINT "ActivityImage_activityId_fkey" FOREIGN KEY ("activityId") REFERENCES public."Activity"(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: Activity Activity_authorId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public."Activity"
    ADD CONSTRAINT "Activity_authorId_fkey" FOREIGN KEY ("authorId") REFERENCES public."User"(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: MenuItem MenuItem_parentId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public."MenuItem"
    ADD CONSTRAINT "MenuItem_parentId_fkey" FOREIGN KEY ("parentId") REFERENCES public."MenuItem"(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: NewsImage NewsImage_newsId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public."NewsImage"
    ADD CONSTRAINT "NewsImage_newsId_fkey" FOREIGN KEY ("newsId") REFERENCES public."News"(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: News News_authorId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public."News"
    ADD CONSTRAINT "News_authorId_fkey" FOREIGN KEY ("authorId") REFERENCES public."User"(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: StructureMember StructureMember_personnelId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public."StructureMember"
    ADD CONSTRAINT "StructureMember_personnelId_fkey" FOREIGN KEY ("personnelId") REFERENCES public."Personnel"(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- PostgreSQL database dump complete
--

\unrestrict VsdcBNNj6VCw83w0DoPK2FawDCy45c3Y43hzHoEvpSjaOWdV4rbh0vqCXnbxkxx

