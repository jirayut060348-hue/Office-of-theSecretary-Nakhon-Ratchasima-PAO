--
-- PostgreSQL database dump
--

\restrict 8XpOV3QOtcl3RqpwSAd9FItZ44MsvEz9knJfuyXX8I5b7yilaAEIXlsTocPaIdb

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

ALTER TABLE IF EXISTS ONLY public."News" DROP CONSTRAINT IF EXISTS "News_authorId_fkey";
ALTER TABLE IF EXISTS ONLY public."NewsImage" DROP CONSTRAINT IF EXISTS "NewsImage_newsId_fkey";
ALTER TABLE IF EXISTS ONLY public."MenuItem" DROP CONSTRAINT IF EXISTS "MenuItem_parentId_fkey";
ALTER TABLE IF EXISTS ONLY public."Activity" DROP CONSTRAINT IF EXISTS "Activity_authorId_fkey";
ALTER TABLE IF EXISTS ONLY public."ActivityImage" DROP CONSTRAINT IF EXISTS "ActivityImage_activityId_fkey";
DROP INDEX IF EXISTS public."User_username_key";
DROP INDEX IF EXISTS public."User_email_key";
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
    "updatedAt" timestamp(3) without time zone NOT NULL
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
    "updatedAt" timestamp(3) without time zone NOT NULL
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
    theme text DEFAULT 'blue-modern'::text NOT NULL,
    "primaryColor" text DEFAULT '#1e40af'::text NOT NULL,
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
    "termsOfService" text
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
cmx4hzasx000bvescw3nw8bsa	ฝ่ายส่งเสริมการท่องเที่ยว ร่วมประชุมพัฒนาเศรษฐกิจสร้างสรรค์ “ย่านจอมพล”	Tourism promotion division joins the Yan Chomphon meeting	วันอังคารที่ 13 มกราคม 2569 นายก อบจ.นครราชสีมา มอบหมายให้ฝ่ายส่งเสริมการท่องเที่ยว ร่วมประชุมคณะดำเนินการจัดงานพัฒนาเศรษฐกิจสร้างสรรค์ “ย่านจอมพล” ครั้งที่ 1/2569 เพื่อวางแผนและกำหนดแนวทางการดำเนินงาน	\N	สำนักงานวัฒนธรรมจังหวัดนครราชสีมา	/uploads/activities/sample-1.jpg	2026-12-01 09:31:32.334	t	0	2026-12-01 09:31:32.337	2026-12-01 09:31:32.337	\N
cmx4hzat0000evescshc9pexk	ประชุมหัวหน้าส่วนราชการ ครั้งที่ 1/2569 ประจำเดือนมกราคม	Heads of government agencies meeting 1/2569	ประชุมหัวหน้าส่วนราชการ เพื่อมอบนโยบายในการปฏิบัติงานและติดตามผลการดำเนินงานประจำเดือน	\N	ลานย่าโม	\N	2026-12-01 09:31:32.339	t	1	2026-12-01 09:31:32.34	2026-12-01 09:31:32.34	\N
cmx5klxmp0000vesowx1hhuig	test	\N	-test	\N	ลานย่า	\N	2026-12-02 00:00:00	t	0	2026-12-02 03:32:53.761	2026-12-02 03:32:53.761	\N
cmx5kmlvh0001veso1rqu6ltj	test02	ิอิอิ	อิอิ	\N	ลานย่า	\N	2026-12-02 00:00:00	t	0	2026-12-02 03:33:25.18	2026-12-02 03:33:25.18	\N
cmx5kn3g90002vesoyqauapys	test	03	vbfvb	\N	ลานย่า	\N	2026-12-02 00:00:00	t	0	2026-12-02 03:33:47.961	2026-12-02 03:33:47.961	\N
cmx5u1fvk0001velchjoszshq	test03	-test	-test	-test	ลานย่า	\N	2026-12-05 00:00:00	t	0	2026-12-02 07:56:53.792	2026-12-02 07:56:53.792	\N
cmx5u25ak0002velceedceluo	test05	-test	test	test	ลานย่า	\N	2026-12-05 00:00:00	t	0	2026-12-02 07:57:26.732	2026-12-02 07:57:26.732	\N
\.


--
-- Data for Name: ActivityImage; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public."ActivityImage" (id, "imageUrl", "sortOrder", "activityId") FROM stdin;
cmx4hzasx000cvesci0was18z	/uploads/activities/sample-1.jpg	0	cmx4hzasx000bvescw3nw8bsa
cmx4hzasx000dvescwvwxn9yp	/uploads/activities/sample-2.jpg	1	cmx4hzasx000bvescw3nw8bsa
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
cmx4hzasp0008vesclsg3jelr	ผลการเลือกตั้ง ส.อบจ. อ.ด่านขุนทด เขต 2 (อย่างไม่เป็นทางการ)	Local election results, Dan Khun Thot District Zone 2 (unofficial)	สำนักปลัดองค์การบริหารส่วนจังหวัดนครราชสีมา รายงานผลการเลือกตั้งสมาชิกสภาองค์การบริหารส่วนจังหวัด แทนตำแหน่งที่ว่าง อย่างไม่เป็นทางการ	\N	\N	2026-12-01 09:31:32.329	t	0	2026-12-01 09:31:32.329	2026-12-01 09:31:32.329	\N
cmx4hzasq0009vescxun4tw8y	ประชุมคณะกรรมการติดตามและประเมินผลแผนพัฒนา อบจ.	Development plan monitoring & evaluation committee meeting	เพื่อขับเคลื่อนงานด้านแผนพัฒนาท้องถิ่น ณ ห้องประชุมสำนักปลัดองค์การบริหารส่วนจังหวัดนครราชสีมา	\N	\N	2026-12-01 09:31:32.331	t	1	2026-12-01 09:31:32.331	2026-12-01 09:31:32.331	\N
cmx4hzasr000avescldsgmsi1	ประชาสัมพันธ์การป้องกันและบรรเทาสาธารณภัยในพื้นที่	Public announcement on disaster prevention and mitigation	ฝ่ายป้องกันและบรรเทาสาธารณภัย ขอเชิญชวนประชาชนเตรียมความพร้อมรับมือสถานการณ์ภัยในช่วงฤดูหนาว	\N	\N	2026-12-01 09:31:32.332	t	2	2026-12-01 09:31:32.332	2026-12-01 09:31:32.332	\N
\.


--
-- Data for Name: NewsImage; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public."NewsImage" (id, "imageUrl", "sortOrder", "newsId") FROM stdin;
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

COPY public."Personnel" (id, name, "nameEn", "position", "positionEn", department, "photoUrl", "isLead", "isActive", "sortOrder", "createdAt", "updatedAt") FROM stdin;
cmx4hzatd000nvescq8ggbw62	(ระบุชื่อ–สกุล)	\N	หัวหน้าสำนักปลัดองค์การบริหารส่วนจังหวัดนครราชสีมา	\N	ผู้บริหาร	\N	t	t	0	2026-12-01 09:31:32.354	2026-12-01 09:31:32.354
cmx4hzatf000ovescwex5pbgu	(ระบุชื่อ–สกุล)	\N	หัวหน้าฝ่ายบริหารงานทั่วไป	\N	ฝ่ายบริหารงานทั่วไป	\N	f	t	1	2026-12-01 09:31:32.355	2026-12-01 09:31:32.355
cmx4hzatg000pvescldp0d5fl	(ระบุชื่อ–สกุล)	\N	นักจัดการงานทั่วไปชำนาญการ	\N	ฝ่ายบริหารงานทั่วไป	\N	f	t	2	2026-12-01 09:31:32.356	2026-12-01 09:31:32.356
cmx4hzatg000qvesct304uo4x	(ระบุชื่อ–สกุล)	\N	เจ้าพนักงานธุรการชำนาญงาน	\N	ฝ่ายบริหารงานทั่วไป	\N	f	t	3	2026-12-01 09:31:32.357	2026-12-01 09:31:32.357
cmx4hzath000rvescp0o6go7f	(ระบุชื่อ–สกุล)	\N	หัวหน้าฝ่ายการประชุม	\N	ฝ่ายการประชุม	\N	f	t	4	2026-12-01 09:31:32.358	2026-12-01 09:31:32.358
cmx4hzati000svescjfbftt5d	(ระบุชื่อ–สกุล)	\N	นักจัดการงานทั่วไปชำนาญการ	\N	ฝ่ายการประชุม	\N	f	t	5	2026-12-01 09:31:32.358	2026-12-01 09:31:32.358
cmx4hzatj000tveschilj515d	(ระบุชื่อ–สกุล)	\N	หัวหน้าฝ่ายส่งเสริมการท่องเที่ยว	\N	ฝ่ายส่งเสริมการท่องเที่ยว	\N	f	t	6	2026-12-01 09:31:32.359	2026-12-01 09:31:32.359
cmx4hzatj000uvescr06ofdh4	(ระบุชื่อ–สกุล)	\N	นักวิชาการการท่องเที่ยวชำนาญการ	\N	ฝ่ายส่งเสริมการท่องเที่ยว	\N	f	t	7	2026-12-01 09:31:32.36	2026-12-01 09:31:32.36
\.


--
-- Data for Name: Popup; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public."Popup" (id, title, "imageUrl", "linkUrl", "isEnabled", "startAt", "endAt", "createdAt", "updatedAt") FROM stdin;
cmx4hzau00018vescuv6h2ya9	ประกาศสำนักปลัด อบจ.นครราชสีมา	/uploads/popup/sample.jpg	\N	f	\N	\N	2026-12-01 09:31:32.377	2026-12-01 09:31:32.377
\.


--
-- Data for Name: SiteSetting; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public."SiteSetting" (id, "siteName", "siteNameEn", description, "logoUrl", "faviconUrl", theme, "primaryColor", address, phone, email, "facebookUrl", "mapEmbedUrl", "updatedAt", "footerCredit", "officeHours", "privacyPolicy", stats, "termsOfService") FROM stdin;
cmx4h9oxd0001ve8kqiz6kt3n	สำนักปลัดองค์การบริหารส่วนจังหวัดนครราชสีมา	Office of the Secretary, Nakhon Ratchasima PAO	เว็บไซต์สำนักปลัดองค์การบริหารส่วนจังหวัดนครราชสีมา (จำลองเพื่อการเรียนรู้)	/uploads/settings/dc465b7d-3905-44a8-8647-95c62f698307.webp	\N	blue-modern	#1e40af	ถนนกำแหงสงคราม ตำบลในเมือง อำเภอเมือง จังหวัดนครราชสีมา 30000	044 247 605	saraban@koratpao.go.th	https://www.facebook.com/profile.php?id=100064620946368	https://www.google.com/maps/embed?pb=!1m14!1m8!1m3!1d2725.4488028701985!2d102.0953331565949!3d14.972337993843277!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x31194de8875d63b5%3A0xbc5f64c3ac449cbf!2z4Liq4Liz4LiZ4Lix4LiB4LiB4Liy4Lij4Lio4Li24LiB4Lip4Liy4LivIOC4reC4muC4iC7guJnguITguKPguKPguLLguIrguKrguLXguKHguLI!5e0!3m2!1sth!2sth!4v1796197969936!5m2!1sth!2sth	2026-12-03 03:26:29.875	\N	จันทร์ – ศุกร์ เวลา 08:30 – 16:30 น. (เว้นวันหยุดราชการ)	\N	[{"label": "ฝ่ายบริหารงาน", "value": "6"}, {"label": "บริการออนไลน์", "value": "24/7"}, {"label": "อำเภอ", "value": "32"}, {"label": "โรงเรียนในสังกัด", "value": "58"}]	\N
\.


--
-- Data for Name: User; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public."User" (id, email, name, "passwordHash", role, "isActive", "createdAt", "updatedAt", username) FROM stdin;
cmx4h9ows0000ve8kkffrb8f6	admin@sp.koratpao.local	ผู้ดูแลระบบ	$2a$10$BlfNMFs5vJjNRv.AmvEZGuEEmpXQ3Wjvozz3l/EfBy4HFbicTmr3G	ADMIN	t	2026-12-01 09:11:37.561	2026-12-01 09:11:37.561	admin
cmx4hzasa0001vescz4khzs3c	member@sp.koratpao.local	เจ้าหน้าที่ตัวอย่าง	$2a$10$vVGvndqigwnARLUsrsP/B.LZL7oiaJNnJwCKP3Xm4ERtfhCO3HgBa	EDITOR	t	2026-12-01 09:31:32.315	2026-12-01 09:31:32.315	member
\.


--
-- Data for Name: _prisma_migrations; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public._prisma_migrations (id, checksum, finished_at, migration_name, logs, rolled_back_at, started_at, applied_steps_count) FROM stdin;
b4a70821-cc22-4aa4-ba22-7e207ddfc442	288b0344d9667e1120b11fb04e178d86a9aa30f5d900902cacb539be3d2f28f4	2026-12-01 16:10:21.702111+07	20261201091021_init	\N	\N	2026-12-01 16:10:21.486288+07	1
274ddb56-1a10-4038-baf9-8be665e0a2a6	bcb026f490794ef99fc5daf453435193d374e9db835a0e94e4a62a1927aff11f	2026-12-03 09:32:20.270993+07	20261203023142_news_images	\N	\N	2026-12-03 09:32:20.253611+07	1
270736af-d9ce-427f-b3f9-d24900cd942b	db6c0a45dc78be921411511b926cc7c4d9f09de1ccb94dbf44c560c6255a8568	2026-12-03 09:57:54.87806+07	20261203060000_user_username	\N	\N	2026-12-03 09:57:54.850965+07	1
002ebbb7-456b-42b7-b8af-567c821308d6	d530ce6fafb7927e29c528d1c0d26d9d3294f3a3da5daaba938d02ac0412256c	2026-12-03 10:19:54.002077+07	20261203080000_site_extras	\N	\N	2026-12-03 10:19:53.995637+07	1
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
-- PostgreSQL database dump complete
--

\unrestrict 8XpOV3QOtcl3RqpwSAd9FItZ44MsvEz9knJfuyXX8I5b7yilaAEIXlsTocPaIdb

