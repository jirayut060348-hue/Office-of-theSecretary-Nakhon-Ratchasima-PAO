import Link from "next/link";
import ActionForm from "./ActionForm";
import { saveUser } from "@/app/admin/users/actions";

type UserRow = {
  id: string;
  username: string | null;
  email: string;
  name: string | null;
  role: string;
  isActive: boolean;
  departmentId?: string | null;
};

const input =
  "w-full px-3 py-2 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-brand focus:border-brand";

export default function UserForm({
  user,
  departments,
}: {
  user?: UserRow;
  departments: { id: string; name: string }[];
}) {
  const editing = !!user;
  return (
    // group + has-[...] : แสดงช่อง "ฝ่าย" เฉพาะเมื่อเลือกบทบาทสมาชิกฝ่าย (CSS ล้วน ไม่ต้องใช้ JS)
    <ActionForm action={saveUser} className="group bg-white rounded-xl border border-line shadow-sm p-6 max-w-2xl space-y-4">
      {user && <input type="hidden" name="id" value={user.id} />}

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label htmlFor="u-username" className="block text-sm text-slate-600 mb-1">ชื่อผู้ใช้ (ใช้ล็อกอิน) *</label>
          <input
            id="u-username"
            name="username"
            required
            defaultValue={user?.username ?? ""}
            pattern="[A-Za-z0-9._\-]{3,30}"
            title="ภาษาอังกฤษ ตัวเลข จุด ขีด หรือขีดล่าง 3–30 ตัวอักษร"
            autoCapitalize="none"
            spellCheck={false}
            placeholder="เช่น somchai.k"
            className={input}
          />
          <p className="text-xs text-slate-400 mt-1">a–z, 0–9, . _ - (3–30 ตัว) ไม่สนตัวพิมพ์เล็ก/ใหญ่</p>
        </div>
        <div>
          <label htmlFor="u-email" className="block text-sm text-slate-600 mb-1">อีเมล *</label>
          <input id="u-email" name="email" type="email" required defaultValue={user?.email} className={input} />
          <p className="text-xs text-slate-400 mt-1">ล็อกอินด้วยอีเมลแทนชื่อผู้ใช้ก็ได้</p>
        </div>
      </div>
      <div>
        <label htmlFor="u-name" className="block text-sm text-slate-600 mb-1">ชื่อที่แสดง</label>
        <input id="u-name" name="name" defaultValue={user?.name ?? ""} className={input} />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label htmlFor="u-role" className="block text-sm text-slate-600 mb-1">บทบาท (สิทธิ์) *</label>
          <select id="u-role" name="role" defaultValue={user?.role ?? "MEMBER"} className={input}>
            <option value="MEMBER">สมาชิกฝ่าย (เฉพาะฝ่ายของตัวเอง)</option>
            <option value="EDITOR">เจ้าหน้าที่ (จัดการเนื้อหาได้ทุกฝ่าย)</option>
            <option value="ADMIN">ผู้ดูแลระบบ (จัดการสมาชิก + ทุกอย่าง)</option>
          </select>
        </div>
        <div>
          <label className="block text-sm text-slate-600 mb-1">
            {editing ? "รหัสผ่านใหม่ (เว้นว่างถ้าไม่เปลี่ยน)" : "รหัสผ่าน *"}
          </label>
          <input
            name="password"
            type="password"
            required={!editing}
            minLength={6}
            autoComplete="new-password"
            placeholder={editing ? "••••••" : "อย่างน้อย 6 ตัวอักษร"}
            className={input}
          />
        </div>
      </div>

      <div className="hidden group-has-[#u-role_option[value=MEMBER]:checked]:block rounded-lg border border-sky-200 bg-sky-50 p-4">
        <label htmlFor="u-dept" className="block text-sm font-medium text-slate-700 mb-1">ฝ่ายที่ดูแล *</label>
        <select id="u-dept" name="departmentId" defaultValue={user?.departmentId ?? ""} className={input + " bg-white"}>
          <option value="">— เลือกฝ่าย —</option>
          {departments.map((d) => (
            <option key={d.id} value={d.id}>{d.name}</option>
          ))}
        </select>
        <p className="text-xs text-slate-500 mt-2">
          สมาชิกฝ่ายเพิ่ม แก้ไข และลบ <strong>กิจกรรม เอกสาร และระบบที่ให้บริการ</strong> ได้เฉพาะของฝ่ายนี้
          · มองไม่เห็นและแก้ไขของฝ่ายอื่นไม่ได้ · เข้าเมนูอื่นในหลังบ้านไม่ได้
        </p>
      </div>

      <label className="flex items-center gap-2 text-sm text-slate-700">
        <input type="checkbox" name="isActive" defaultChecked={user ? user.isActive : true} />
        เปิดใช้งานบัญชี (ล็อกอินได้)
      </label>

      <div className="flex gap-3 pt-2">
        <button className="px-5 py-2 rounded-lg sp-gradient text-white font-medium">บันทึก</button>
        <Link href="/admin/users" className="px-5 py-2 rounded-lg border border-slate-300 text-slate-600">ยกเลิก</Link>
      </div>
    </ActionForm>
  );
}
