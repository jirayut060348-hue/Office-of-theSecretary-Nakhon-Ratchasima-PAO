/**
 * การ์ด "กำลังพัฒนา" ใช้ร่วมกันในหน้าหลังบ้านที่ยังไม่ทำ
 * ข่าว (news) คือ template เต็ม — ส่วนอื่นทำตามรูปแบบเดียวกันได้
 */
export default function Placeholder({ title }: { title: string }) {
  return (
    <div>
      <h1 className="text-xl font-bold text-slate-800 mb-6">{title}</h1>
      <div className="bg-white rounded-xl border border-dashed border-slate-300 p-10 text-center text-slate-400">
        <p>ส่วนนี้ใช้รูปแบบเดียวกับ “ข่าวประชาสัมพันธ์”</p>
        <p className="text-sm mt-2">
          คัดลอกโฟลเดอร์ <code>src/app/admin/news</code> แล้วเปลี่ยนชื่อ model ได้เลย
        </p>
      </div>
    </div>
  );
}
