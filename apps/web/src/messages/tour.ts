import type { Widen } from './public';

/**
 * The studio's guided tours (ADR 0035): one title and a short text per step, in every language.
 * Written the way one would explain it to someone sitting next to them: what the button does and
 * when to press it. The steps and their order are in lib/tour/tours.
 */
export const tourTh = {
  open: 'สอนใช้งาน',
  openHint: 'ดูวิธีใช้หน้านี้ทีละขั้น',
  next: 'ไปต่อ',
  back: 'ย้อนกลับ',
  skip: 'ข้าม',
  done: 'เข้าใจแล้ว',
  important: 'สำคัญ',
  progress: 'ขั้นที่ {step, number} จาก {total, number}',
  steps: {
    welcome: {
      title: 'ยินดีต้อนรับครับ มาดูวิธีใช้กัน',
      body: 'เดี๋ยวพาดูทีละปุ่มว่ากดแล้วได้อะไร ใช้เวลาไม่นาน กด “ไปต่อ” หรือแตะตรงไหนก็ได้เพื่อดูขั้นถัดไป ถ้ารู้แล้วกด “ข้าม” ได้เลย',
    },
    newEvent: {
      title: 'เริ่มจากสร้างอีเวนต์',
      body: '1 งาน = 1 อีเวนต์ เช่น “งานวิ่ง 2569” กดปุ่มนี้ ใส่ชื่องาน แล้วระบบจะทำลิงก์กับ QR Code ให้ลูกค้าเองเลย',
    },
    uploadFirst: {
      title: 'อัปโหลดรูป ต้องเลือกอีเวนต์ก่อน',
      body: 'กดปุ่มนี้แล้วระบบจะถามว่าจะเอารูปเข้างานไหน เลือกให้ถูกงานก่อน แล้วค่อยเลือกรูป รูปต้องอยู่ในอีเวนต์เท่านั้น ลูกค้าถึงจะเห็นและสแกนหน้าหารูปเจอ ถ้ายังไม่มีอีเวนต์ ให้สร้างก่อนนะครับ',
    },
    cardOpen: {
      title: 'กดรูปปกเพื่อเข้าไปในงาน',
      body: 'ข้างในจะเห็นรูปทั้งหมดของงานนี้ อยากเพิ่มรูปก็เข้ามาอัปโหลดในนี้ได้เลย รูปเข้าถูกงานแน่นอน',
    },
    cardEdit: {
      title: 'ดินสอ = แก้ไขงาน',
      body: 'เปลี่ยนชื่องาน ใส่ภาพปก ตั้งรหัสผ่าน หรือเลือกว่าจะให้ลูกค้าเห็นทุกรูปหรือเห็นแค่รูปตัวเอง อยู่ในปุ่มนี้หมด',
    },
    cardPublish: {
      title: 'รูปตา = เปิดหรือปิดให้ลูกค้าดู',
      body: 'ยังไม่อยากให้ใครเห็นรูปก็กดปิดไว้ก่อน พอพร้อมค่อยกดเปิด ลิงก์กับ QR Code ยังเป็นอันเดิม ไม่ต้องส่งใหม่',
    },
    cardQr: {
      title: 'QR Code ให้ลูกค้าสแกน',
      body: 'กดเพื่อบันทึก QR Code ไปพิมพ์ตั้งหน้างาน หรือส่งให้ลูกค้า สแกนแล้วเข้าหน้ารูปของงานนี้ทันที',
    },
    cardCopyLink: {
      title: 'คัดลอกลิงก์ส่งให้ลูกค้า',
      body: 'กดทีเดียวลิงก์ก็ถูกคัดลอกแล้ว เอาไปวางใน LINE หรือ Facebook ได้เลย',
    },
    cardStats: {
      title: 'ดูว่ามีคนเข้ามาดูเท่าไหร่',
      body: 'กดดูได้ว่ามีคนเข้าชมกี่คน สแกนหน้ากี่ครั้ง และดาวน์โหลดไปกี่รูป',
    },
    cardDownload: {
      title: 'โหลดรูปทั้งงานเก็บไว้',
      body: 'ระบบจะรวมรูปทั้งงานเป็นไฟล์ zip ให้ งานที่รูปเยอะอาจต้องรอสักพัก',
    },
    cardTrash: {
      title: 'ลบงาน',
      body: 'กดแล้วงานและรูปข้างในจะย้ายไปถังขยะ ยังไม่หายทันที กดผิดก็ไปกู้คืนได้ที่เมนู “ถังขยะ”',
    },
    cardMenu: {
      title: 'จุดสามจุด = ปุ่มอื่น ๆ ทั้งหมด',
      body: 'QR Code คัดลอกลิงก์ ปิดไม่ให้ลูกค้าดู ดาวน์โหลดทั้งงาน และลบงาน อยู่ในนี้',
    },
    overview: {
      title: 'ยอดรวมของทุกงาน',
      body: 'ดูคร่าว ๆ ว่าช่วงนี้มีคนเข้าชม ดาวน์โหลด และคุณอัปโหลดไปเท่าไหร่ กดเปลี่ยนจำนวนวันได้ที่มุมขวาบน',
    },
    filter: {
      title: 'งานเยอะ หาไม่เจอ?',
      body: 'พิมพ์ชื่องานในช่องค้นหา หรือกดกรองดูเฉพาะงานที่เปิดให้ดูอยู่หรือปิดไว้ก็ได้',
    },
    navOpen: {
      title: 'เมนูทั้งหมดอยู่ตรงนี้',
      body: 'กดเพื่อไปหน้าอื่น เช่น รูปล่าสุด ออกแบบหน้าแชร์ สั่งพิมพ์ และถังขยะ แต่ละหน้ามีสอนให้ตอนเข้าครั้งแรก',
    },
    navRecent: {
      title: 'ล่าสุด',
      body: 'รวมรูปที่เพิ่งอัปโหลดจากทุกงาน ไว้เช็กว่ารูปขึ้นครบไหม หรือเลือกหลายรูปเพื่อเปลี่ยนชื่อหรือลบพร้อมกัน',
    },
    navDesigns: {
      title: 'ออกแบบหน้าแชร์',
      body: 'แต่งหน้าแรกที่ลูกค้าเห็นตอนเปิดลิงก์ ใส่โลโก้ เปลี่ยนสี เปลี่ยนรูปพื้นหลังได้เอง',
    },
    navSync: {
      title: 'ซิงก์โฟลเดอร์',
      body: 'เลือกโฟลเดอร์ในคอมไว้ แล้วรูปใหม่ที่ลงโฟลเดอร์นั้นจะขึ้นเว็บให้เอง เหมาะกับคนที่แต่งรูปใน Lightroom ระหว่างงาน',
    },
    navPrint: {
      title: 'สั่งพิมพ์',
      body: 'ถ้ารับพิมพ์รูปหน้างาน ลูกค้ากดสั่งพิมพ์จากมือถือ แล้วรายการจะเด้งมาที่หน้านี้',
    },
    navTrash: {
      title: 'ถังขยะ',
      body: 'ลบอะไรผิดไป เข้ามากู้คืนได้ที่นี่ก่อนที่ระบบจะลบถาวร',
    },
    packageChip: {
      title: 'แพ็กเกจเหลือเท่าไหร่',
      body: 'ดูวันที่เหลือและจำนวนรูปที่ใช้ไปได้ตรงนี้ ใกล้หมดก็กดปุ่มนี้ซื้อวันหรือซื้อรูปเพิ่มได้',
    },
    account: {
      title: 'บัญชีของคุณ',
      body: 'เปลี่ยนรหัสผ่าน เปลี่ยนภาษา หรือออกจากระบบ กดที่วงกลมนี้',
    },
    again: {
      title: 'ลืมตรงไหน กดดูใหม่ได้ตลอด',
      body: 'กดปุ่มนี้เมื่อไหร่ก็จะสอนวิธีใช้ของหน้าที่เปิดอยู่ให้อีกรอบ',
    },
    eventUpload: {
      title: 'อัปโหลดรูปเข้างานนี้',
      body: 'ตอนนี้คุณอยู่ในงานนี้แล้ว กดปุ่มนี้เลือกรูปกี่รูปก็ได้ รูปจะเข้างานนี้ทั้งหมด ก่อนกดดูชื่องานด้านบนให้ตรงก่อนนะครับ',
    },
    eventDrop: {
      title: 'ใช้คอม ลากรูปมาวางได้เลย',
      body: 'ลากรูปหรือทั้งโฟลเดอร์มาวางบนหน้านี้ได้ รับไฟล์ JPG, PNG, WebP และวิดีโอ MP4, MOV ส่วนไฟล์ RAW กับ HEIC ต้องแปลงเป็น JPG ก่อน',
    },
    eventWait: {
      title: 'อัปโหลดอยู่ อย่าเพิ่งปิดหน้านี้',
      body: 'ถ้าปิดแท็บหรือปิดคอม รูปที่ยังไปไม่ถึงจะค้าง รอให้แถบอัปโหลดด้านล่างขึ้นว่าเสร็จครบก่อน หลังจากนั้นระบบจะเตรียมรูปและอ่านใบหน้าให้เอง รูปเยอะก็รอนานหน่อย',
    },
    eventSelect: {
      title: 'เลือกหลายรูปพร้อมกัน',
      body: 'ติ๊กรูปที่ต้องการ แล้วจะมีแถบให้เปลี่ยนชื่อ ย้ายงาน หรือลบทีเดียว ในคอมกด Shift ค้างแล้วกดอีกรูปเพื่อเลือกทั้งช่วงได้',
    },
    eventFileMenu: {
      title: 'จุดสามจุดบนรูป',
      body: 'ดาวน์โหลดรูปต้นฉบับ เปลี่ยนชื่อ ย้ายไปงานอื่น ตั้งเป็นภาพปก หรือลบรูปนี้',
    },
    eventBack: {
      title: 'กลับไปหน้ารวม',
      body: 'กด “อีเวนต์” ตรงนี้เพื่อกลับไปดูงานทั้งหมด',
    },
    editorName: {
      title: 'ชื่องาน',
      body: 'ชื่อนี้ลูกค้าจะเห็นด้วย แก้แล้วอย่าลืมกดปุ่ม “บันทึก” ที่มุมขวาล่าง',
    },
    editorCover: {
      title: 'ภาพปก',
      body: 'อัปโหลดภาพแนวตั้งเอง หรือเลือกจากรูปในงานก็ได้ ถ้าไม่เลือก ระบบจะใช้รูปแรกของงานให้',
    },
    editorLink: {
      title: 'ลิงก์ของงานนี้',
      body: 'กดคัดลอกแล้วส่งให้ลูกค้าได้เลย ปุ่มข้าง ๆ ใช้ปิดไม่ให้ดูชั่วคราว เปิดกลับมาก็ยังเป็นลิงก์เดิม',
    },
    editorMode: {
      title: 'จะให้ลูกค้าเห็นรูปแบบไหน',
      body: 'เลือกได้ว่าจะให้ทุกคนเห็นรูปทั้งงาน หรือให้สแกนหน้าก่อนแล้วเห็นเฉพาะรูปของตัวเอง งานที่อยากให้เป็นส่วนตัวเลือกแบบสแกนหน้า',
    },
    editorDownload: {
      title: 'ให้ดาวน์โหลดได้ไหม',
      body: 'ติ๊กไว้ลูกค้าจะโหลดรูปได้ และเลือกได้ว่าจะให้ขนาดสำหรับลงโซเชียลหรือไฟล์ต้นฉบับ ถ้าให้ดูอย่างเดียวก็เอาติ๊กออก',
    },
    editorPassword: {
      title: 'ตั้งรหัสผ่าน',
      body: 'ติ๊กแล้วใส่รหัส คนที่มีลิงก์ต้องใส่รหัสก่อนถึงจะเข้าดูได้',
    },
    editorExpiry: {
      title: 'ตั้งวันหมดอายุของลิงก์',
      body: 'เลือกวันสุดท้ายที่ให้ดูได้ พ้นวันนั้นลิงก์จะปิดเอง รูปของคุณยังอยู่ครบ',
    },
    editorSettingsSave: {
      title: 'ตั้งค่าเสร็จ ต้องกดตรงนี้',
      body: 'รูปแบบการดู การดาวน์โหลด รหัสผ่าน และวันหมดอายุ จะยังไม่เปลี่ยนจนกว่าจะกดปุ่มนี้',
    },
    editorDesign: {
      title: 'หน้าตาของหน้าแรก',
      body: 'เลือกดีไซน์ที่ลูกค้าจะเห็นตอนเปิดลิงก์ กดเลือกแล้วเปลี่ยนให้ทันที อยากทำแบบของตัวเองไปที่เมนู “ออกแบบหน้าแชร์”',
    },
    editorDisplay: {
      title: 'จอโชว์รูปหน้างาน',
      body: 'เปิดหน้านี้บนทีวีหรือจอที่งาน รูปล่าสุดจะขึ้นเองพร้อม QR Code ให้แขกสแกน',
    },
    editorSave: {
      title: 'บันทึกชื่องาน',
      body: 'ปุ่มนี้บันทึกชื่องาน ส่วนภาพปกกับดีไซน์บันทึกให้เองตอนที่เลือก',
    },
    statsRange: {
      title: 'เลือกช่วงวันที่จะดู',
      body: 'กดเปลี่ยนจำนวนวันตรงนี้ ตัวเลขทั้งหน้าจะเปลี่ยนตาม',
    },
    statsTiles: {
      title: 'ตัวเลขหลัก ๆ ของงาน',
      body: 'มีคนเข้ามาดูกี่คน สแกนหน้ากี่ครั้ง โหลดรูปไปเท่าไหร่ ตัวเลขอาจช้ากว่าจริงไม่กี่นาที',
    },
    statsChart: {
      title: 'กราฟรายวัน',
      body: 'ดูว่าวันไหนคนเข้ามาเยอะ กดสลับดูคนเข้าชม การสแกนหน้า หรือการดาวน์โหลดได้ที่ด้านบนกราฟ',
    },
    statsJourney: {
      title: 'เข้ามาแล้วทำอะไรต่อ',
      body: 'จากคนที่เข้ามาทั้งหมด มีกี่คนที่สแกนหน้า และกี่คนที่โหลดรูปกลับไป',
    },
    recentIntro: {
      title: 'รูปที่เพิ่งอัปโหลด',
      body: 'หน้านี้รวมรูปล่าสุดจากทุกงาน อันใหม่สุดอยู่บนสุด ใช้เช็กได้เลยว่ารูปที่เพิ่งส่งขึ้นมาครบไหม',
    },
    recentStatus: {
      title: 'รูปขึ้นครบไหม ดูตรงนี้',
      body: 'บอกเลยว่าอัปสำเร็จกี่รูป กำลังทำอยู่กี่รูป และไม่สำเร็จกี่รูป กดช่อง “ไม่สำเร็จ” จะเห็นชื่อรูปที่ต้องอัปใหม่',
    },
    recentEvent: {
      title: 'ดูทีละงาน',
      body: 'เลือกงานที่อยากดู รูปจะเรียงเหมือนที่ลูกค้าเห็นในหน้าแชร์ของงานนั้น',
    },
    recentSelectAll: {
      title: 'เลือกทั้งหมดทีเดียว',
      body: 'กดแล้วจะเลือกทุกรูปที่แสดงอยู่ หรือจะติ๊กเลือกทีละรูปก็ได้ พอเลือกแล้วจะมีปุ่มเปลี่ยนชื่อกับลบขึ้นมา',
    },
    designsCreate: {
      title: 'สร้างดีไซน์ใหม่',
      body: 'กดแล้วเลือกแบบสำเร็จที่ชอบ แล้วค่อยเปลี่ยนรูป ข้อความ และสีเป็นของคุณ ไม่ต้องเริ่มจากศูนย์',
    },
    designsCard: {
      title: 'กดที่รูปเพื่อแก้ไข',
      body: 'ดีไซน์ที่ทำไว้อยู่ตรงนี้ทั้งหมด กดรูปตัวอย่างเพื่อเปิดมาแก้ต่อ งานที่ใช้ดีไซน์นี้อยู่จะเปลี่ยนตามให้ด้วย',
    },
    designsMenu: {
      title: 'ตั้งเป็นแบบหลัก',
      body: 'กดจุดสามจุด แล้วเลือก “ตั้งเป็นแบบหลัก” งานใหม่จะใช้ดีไซน์นี้ให้เอง ทำสำเนา เปลี่ยนชื่อ หรือลบก็อยู่ในนี้',
    },
    designerPanels: {
      title: 'หยิบของมาใส่จากฝั่งซ้าย',
      body: 'เลือกแบบสำเร็จรูป เพิ่มข้อความ รูปทรง รูปของคุณเอง หรือเปลี่ยนพื้นหลังได้จากแถบนี้',
    },
    designerStage: {
      title: 'ตรงกลางคือหน้าที่ลูกค้าเห็น',
      body: 'กดที่ชิ้นไหนก็ลากย้ายหรือดึงมุมเพื่อปรับขนาดได้ กดสองครั้งที่ข้อความเพื่อพิมพ์แก้',
    },
    designerProperties: {
      title: 'ปรับรายละเอียดฝั่งขวา',
      body: 'กดเลือกชิ้นงานก่อน แล้วสี ขนาด และตัวอักษรของชิ้นนั้นจะขึ้นให้ปรับตรงนี้',
    },
    designerPhotos: {
      title: 'ให้เห็นรูปทั้งงานหรือไม่',
      body: 'เอาติ๊กออก ลูกค้าจะไม่เห็นรูปรวม ต้องสแกนหน้าก่อนถึงจะเห็นรูปของตัวเอง',
    },
    designerUndo: {
      title: 'ทำพลาด กดย้อนได้',
      body: 'ลูกศรซ้ายย้อนกลับ ลูกศรขวาทำซ้ำ ไม่ต้องกลัวพัง',
    },
    designerPreview: {
      title: 'ดูตัวอย่างก่อนใช้จริง',
      body: 'กดดูว่าบนมือถือลูกค้าจะหน้าตายังไง งานที่แก้บันทึกให้เอง ดูสถานะได้ข้างชื่อดีไซน์',
    },
    syncSource: {
      title: '1. เลือกโฟลเดอร์ในคอม',
      body: 'เลือกโฟลเดอร์ที่รูปจะเข้ามา เช่น โฟลเดอร์ที่ Lightroom ส่งออกรูป แล้วกดอนุญาตให้เว็บอ่านไฟล์',
    },
    syncDestination: {
      title: '2. เลือกอีเวนต์ปลายทาง',
      body: 'เลือกว่าจะให้รูปเข้างานไหน ถ้ายังไม่เลือก จะกดเริ่มไม่ได้ รูปจะได้ไม่หลุดไปอยู่นอกงานจนลูกค้าหาไม่เจอ',
    },
    syncOptions: {
      title: '3. จะเอารูปเก่าด้วยไหม',
      body: 'ติ๊กไว้ รูปที่มีในโฟลเดอร์อยู่แล้วจะขึ้นด้วย เอาติ๊กออกจะขึ้นเฉพาะรูปที่เข้ามาใหม่',
    },
    syncStart: {
      title: '4. กดเริ่ม แล้วทำงานต่อได้เลย',
      body: 'รูปใหม่จะขึ้นให้เอง แค่เปิดแท็บนี้ทิ้งไว้ และอย่าให้คอมหลับ',
    },
    syncStatus: {
      title: 'ดูว่ารูปขึ้นถึงไหนแล้ว',
      body: 'ตรงนี้บอกว่ากำลังทำงานอยู่ไหม ขึ้นไปแล้วกี่รูป รออีกกี่รูป และมีรูปไหนไม่สำเร็จบ้าง จะพักหรือเลิกซิงก์ก็กดด้านล่าง',
    },
    syncWatermark: {
      title: 'ใส่ลายน้ำหรือกรอบให้อัตโนมัติ',
      body: 'ใส่โลโก้หรือกรอบรูปไว้ รูปที่ขึ้นผ่านการซิงก์จะติดให้ทุกใบ รูปต้นฉบับในคอมไม่เปลี่ยน',
    },
    printEnable: {
      title: 'เปิดรับสั่งพิมพ์ก่อน',
      body: 'ติ๊กช่องนี้ ลูกค้าถึงจะเห็นปุ่มสั่งพิมพ์ตอนกดดูรูป ปรับเสร็จแล้วกดบันทึกด้านล่างด้วย',
    },
    printApproval: {
      title: 'ให้พิมพ์เลย หรือรอคุณกดอนุมัติ',
      body: 'เลือกอัตโนมัติ ใครสั่งก็เข้าคิวพิมพ์ทันที เลือกแบบอนุมัติเอง คุณจะได้ดูก่อนทุกใบ',
    },
    printLimit: {
      title: 'จำกัดจำนวนต่อเครื่อง',
      body: 'กันคนเดียวสั่งเยอะเกินไป ใส่ได้ว่ามือถือ 1 เครื่องสั่งได้กี่ใบต่องาน',
    },
    printSizes: {
      title: 'ขนาดกระดาษที่มี',
      body: 'ติ๊กเฉพาะขนาดที่คุณมีกระดาษ ลูกค้าจะเลือกได้แค่ที่ติ๊กไว้',
    },
    printStation: {
      title: 'เครื่องที่ต่อกับปรินเตอร์',
      body: 'ติ๊กช่องนี้เฉพาะในคอมที่ต่อปรินเตอร์ แล้วเปิดหน้านี้ทิ้งไว้ รูปในคิวจะพิมพ์ออกมาทีละใบ',
    },
    printOrders: {
      title: 'รายการที่ลูกค้าสั่ง',
      body: 'กดดูแยกตามสถานะได้ รายการที่รออนุมัติจะมีตัวเลขสีแดงขึ้นเตือน',
    },
    trashRestore: {
      title: 'กู้คืนของที่ลบผิด',
      body: 'ติ๊กเลือกรูปหรืองานที่อยากได้คืน แล้วกดปุ่มนี้ ของจะกลับไปอยู่ที่เดิม',
    },
    trashEmpty: {
      title: 'ลบถาวร ระวังหน่อยนะครับ',
      body: 'กดแล้วทุกอย่างในถังขยะจะหายไปเลย กู้คืนไม่ได้ ถ้าไม่กด ระบบจะลบให้เองตามวันที่บอกไว้ใต้รูป',
    },
    packageCurrent: {
      title: 'แพ็กเกจที่ใช้อยู่',
      body: 'ดูได้ว่าใช้ได้ถึงวันไหน และอัปโหลดได้อีกกี่รูป',
    },
    packageDays: {
      title: 'ซื้อวันเพิ่ม',
      body: 'งานยังไม่จบแต่วันใกล้หมด เลือกจำนวนวันที่อยากเพิ่ม ลิงก์เดิมของลูกค้าจะใช้ต่อได้เลย',
    },
    packagePhotos: {
      title: 'ซื้อจำนวนรูปเพิ่ม',
      body: 'รูปใกล้เต็มแต่ยังมีวันเหลือ เลือกซื้อเฉพาะจำนวนรูปได้',
    },
    packagePlans: {
      title: 'ต่อแพ็กเกจใหม่',
      body: 'อยากได้ทั้งวันและรูปเพิ่ม เลือกต่อทั้งแพ็กเกจจากตรงนี้',
    },
  },
} as const;

export type TourStepId = keyof typeof tourTh.steps;
type TourMessages = Widen<typeof tourTh>;

export const tourEn: TourMessages = {
  open: 'How to use',
  openHint: 'See how this page works, step by step',
  next: 'Next',
  back: 'Back',
  skip: 'Skip',
  done: 'Got it',
  important: 'Important',
  progress: 'Step {step, number} of {total, number}',
  steps: {
    welcome: {
      title: 'Welcome! Let’s look around',
      body: 'We’ll go button by button and say what each one does. It won’t take long. Press “Next” or tap anywhere to go on. If you know it already, press “Skip”.',
    },
    newEvent: {
      title: 'Start by creating an event',
      body: 'One job is one event, e.g. “City Run 2026”. Press this, type the name, and the link and QR code for your guests are made for you.',
    },
    uploadFirst: {
      title: 'Uploading? Choose the event first',
      body: 'Press this and you’ll be asked which event the photos go into. Pick the right one, then pick the photos. Only photos inside an event can be seen by guests and found by face. No event yet? Create one first.',
    },
    cardOpen: {
      title: 'Press the cover to open the event',
      body: 'Inside are all its photos. Upload more from there and they always land in the right event.',
    },
    cardEdit: {
      title: 'The pencil edits the event',
      body: 'Change the name, add a cover, set a password, or choose whether guests see every photo or only their own.',
    },
    cardPublish: {
      title: 'The eye opens or closes the gallery',
      body: 'Not ready to show the photos? Close it for now and open it later. The link and QR code stay the same.',
    },
    cardQr: {
      title: 'A QR code for your guests',
      body: 'Save it to print for the venue or to send along. Scanning it opens this event’s photos right away.',
    },
    cardCopyLink: {
      title: 'Copy the link to send it',
      body: 'One press copies it. Paste it into LINE, Facebook or anywhere else.',
    },
    cardStats: {
      title: 'See how many people came',
      body: 'How many visited, how many face scans there were and how many photos were downloaded.',
    },
    cardDownload: {
      title: 'Download the whole event',
      body: 'All its photos in one zip file. A big event can take a while to prepare.',
    },
    cardTrash: {
      title: 'Delete the event',
      body: 'The event and its photos go to the trash, not away for good. Pressed it by mistake? Restore it from “Trash”.',
    },
    cardMenu: {
      title: 'The three dots hold everything else',
      body: 'QR code, copy link, close the gallery, download the event and delete it are all in here.',
    },
    overview: {
      title: 'All your events at a glance',
      body: 'How many people visited and downloaded, and how much you uploaded. Change the number of days at the top right.',
    },
    filter: {
      title: 'Too many events?',
      body: 'Type a name to find one, or show only the events that are open or closed.',
    },
    navOpen: {
      title: 'The whole menu is here',
      body: 'Recent photos, page designs, print orders, the trash and more. Each page shows you around on your first visit.',
    },
    navRecent: {
      title: 'Recent',
      body: 'The newest photos of every event. Check that everything arrived, or select many to rename or delete together.',
    },
    navDesigns: {
      title: 'Share page designs',
      body: 'Style the first page guests see: add your logo and change colours and the background.',
    },
    navSync: {
      title: 'Folder sync',
      body: 'Pick a folder on your computer and new photos in it go online by themselves. Great when you edit in Lightroom during the event.',
    },
    navPrint: {
      title: 'Print orders',
      body: 'Printing at the event? Guests order from their phones and the orders show up here.',
    },
    navTrash: {
      title: 'Trash',
      body: 'Deleted something by mistake? Restore it here before it is removed for good.',
    },
    packageChip: {
      title: 'What’s left in your package',
      body: 'Days left and photos used. Running low? Press the button to buy more days or photos.',
    },
    account: {
      title: 'Your account',
      body: 'Change your password or language, or log out, from this circle.',
    },
    again: {
      title: 'Forgot something? See it again',
      body: 'Press this any time to be shown around the page you are on.',
    },
    eventUpload: {
      title: 'Upload into this event',
      body: 'You are inside this event now, so every photo you pick goes into it. Check the event name at the top before you press.',
    },
    eventDrop: {
      title: 'On a computer, just drag and drop',
      body: 'Drop photos or a whole folder anywhere on this page. JPG, PNG, WebP, MP4 and MOV work. Convert RAW and HEIC files to JPG first.',
    },
    eventWait: {
      title: 'Keep this page open while uploading',
      body: 'If you close the tab or the computer, the photos still on their way stop. Wait until the upload panel at the bottom says all are done. After that we prepare the photos and read the faces for you; many photos take longer.',
    },
    eventSelect: {
      title: 'Select many photos at once',
      body: 'Tick the photos you want and a bar appears to rename, move or delete them together. On a computer, hold Shift and click another photo to take everything in between.',
    },
    eventFileMenu: {
      title: 'The three dots on a photo',
      body: 'Download the original, rename it, move it to another event, make it the cover or delete it.',
    },
    eventBack: {
      title: 'Back to all events',
      body: 'Press “Events” here to see all your events again.',
    },
    editorName: {
      title: 'Event name',
      body: 'Guests see this name too. After changing it, remember to press “Save” at the bottom right.',
    },
    editorCover: {
      title: 'Cover',
      body: 'Upload a portrait picture or pick one of the event’s photos. If you don’t, the first photo is used.',
    },
    editorLink: {
      title: 'This event’s link',
      body: 'Copy it and send it to your guests. The button beside it closes the gallery for a while; opening it again keeps the same link.',
    },
    editorMode: {
      title: 'What guests can see',
      body: 'Let everyone see all the photos, or have guests scan their face and see only their own. Choose the face scan for private events.',
    },
    editorDownload: {
      title: 'Can guests download?',
      body: 'Ticked, guests can download, and you choose the social media size or the original file. Untick it for viewing only.',
    },
    editorPassword: {
      title: 'Set a password',
      body: 'Tick it and type one. Anyone with the link has to enter it first.',
    },
    editorExpiry: {
      title: 'Set the link’s last day',
      body: 'After that day the link closes by itself. Your photos all stay.',
    },
    editorSettingsSave: {
      title: 'Done with the settings? Press here',
      body: 'What guests see, downloads, the password and the last day only change once you press this.',
    },
    editorDesign: {
      title: 'How the first page looks',
      body: 'Pick the design guests see when they open the link. It changes right away. Make your own under “Share page designs”.',
    },
    editorDisplay: {
      title: 'A screen at the event',
      body: 'Open this page on a TV or monitor. The newest photos appear by themselves, with a QR code to scan.',
    },
    editorSave: {
      title: 'Save the name',
      body: 'This saves the event’s name. The cover and design are saved as soon as you choose them.',
    },
    statsRange: {
      title: 'Choose the days to look at',
      body: 'Change the number of days here and every number on the page follows.',
    },
    statsTiles: {
      title: 'The main numbers',
      body: 'How many people came, how many face scans and how many downloads. They can be a few minutes behind.',
    },
    statsChart: {
      title: 'Day by day',
      body: 'See which days were busy. Switch between visitors, face scans and downloads above the chart.',
    },
    statsJourney: {
      title: 'What visitors did next',
      body: 'Of everyone who came, how many scanned their face and how many took photos home.',
    },
    recentIntro: {
      title: 'Your latest uploads',
      body: 'The newest photos of every event, newest first. Handy to check that everything you just sent arrived.',
    },
    recentStatus: {
      title: 'Did everything arrive?',
      body: 'How many photos uploaded, how many are on their way and how many failed. Press “Not uploaded” to see which ones to send again.',
    },
    recentEvent: {
      title: 'One event at a time',
      body: 'Choose an event and its photos are in the order guests see on its share page.',
    },
    recentSelectAll: {
      title: 'Select everything at once',
      body: 'This selects every photo shown, or tick them one by one. Buttons to rename and delete appear once something is selected.',
    },
    designsCreate: {
      title: 'Create a design',
      body: 'Start from a ready-made one you like, then change the pictures, text and colours to yours.',
    },
    designsCard: {
      title: 'Press the picture to edit',
      body: 'All your designs are here. Open one to keep working on it. Events that use it change with it.',
    },
    designsMenu: {
      title: 'Make it your default',
      body: 'Open the three dots and make it the default: new events use it by themselves. Duplicate, rename and delete are in here too.',
    },
    designerPanels: {
      title: 'Take things from the left',
      body: 'Pick a template, add text, shapes or your own pictures, or change the background.',
    },
    designerStage: {
      title: 'The middle is what guests see',
      body: 'Click anything to drag it, or pull a corner to resize it. Double-click text to type.',
    },
    designerProperties: {
      title: 'Fine-tune on the right',
      body: 'Select something first; its colour, size and font then show up here.',
    },
    designerPhotos: {
      title: 'Show all the photos or not',
      body: 'Untick it and guests don’t see the gallery. They scan their face to see their own photos.',
    },
    designerUndo: {
      title: 'Made a mistake? Undo it',
      body: 'The left arrow goes back, the right arrow does it again. You can’t break anything.',
    },
    designerPreview: {
      title: 'Preview before you use it',
      body: 'See how it looks on a guest’s phone. Your changes save by themselves; the status is next to the name.',
    },
    syncSource: {
      title: '1. Choose a folder on your computer',
      body: 'The folder your photos arrive in, such as the one Lightroom exports to. Then allow the page to read it.',
    },
    syncDestination: {
      title: '2. Choose the event',
      body: 'Say which event the photos go into. You can’t start without one, so photos never end up outside an event where guests can’t find them.',
    },
    syncOptions: {
      title: '3. Include the photos already there?',
      body: 'Ticked, photos already in the folder go up too. Unticked, only new ones do.',
    },
    syncStart: {
      title: '4. Press start and carry on working',
      body: 'New photos go up by themselves. Just leave this tab open and don’t let the computer sleep.',
    },
    syncStatus: {
      title: 'See how far it is',
      body: 'Whether it is running, how many photos are up, how many are waiting and which failed. Pause or stop it below.',
    },
    syncWatermark: {
      title: 'Add a watermark or frame',
      body: 'Set your logo or a frame and every synced photo gets it. The files on your computer don’t change.',
    },
    printEnable: {
      title: 'Turn on print orders first',
      body: 'Tick this and guests see an order button on each photo. Press save below when you are done.',
    },
    printApproval: {
      title: 'Print right away or approve first',
      body: 'Automatic puts every order straight into the queue. With manual approval you look at each one first.',
    },
    printLimit: {
      title: 'Limit prints per phone',
      body: 'So one person can’t order too many: set how many prints one phone can order per event.',
    },
    printSizes: {
      title: 'Paper sizes you have',
      body: 'Tick only the sizes you have paper for. Guests choose from those.',
    },
    printStation: {
      title: 'The computer with the printer',
      body: 'Tick this only on the computer connected to the printer and leave this page open. Queued photos print one by one.',
    },
    printOrders: {
      title: 'What guests ordered',
      body: 'Switch between the statuses. Orders waiting for you show a red number.',
    },
    trashRestore: {
      title: 'Bring back what you deleted',
      body: 'Tick the photos or events you want back and press this. They return to where they were.',
    },
    trashEmpty: {
      title: 'This deletes for good, careful',
      body: 'Everything in the trash is gone and can’t be restored. If you leave it, items are removed on the date shown under each one.',
    },
    packageCurrent: {
      title: 'Your package',
      body: 'Until when it works and how many more photos you can upload.',
    },
    packageDays: {
      title: 'Buy more days',
      body: 'Not finished but running out of days? Choose how many to add. Your guests’ links keep working.',
    },
    packagePhotos: {
      title: 'Buy more photos',
      body: 'Nearly full but with days left? Buy just the photos.',
    },
    packagePlans: {
      title: 'Renew the package',
      body: 'Need both days and photos? Renew the whole package here.',
    },
  },
};

export const tourZh: TourMessages = {
  open: '使用教程',
  openHint: '一步一步了解本页的用法',
  next: '下一步',
  back: '上一步',
  skip: '跳过',
  done: '明白了',
  important: '重要',
  progress: '第 {step, number} 步，共 {total, number} 步',
  steps: {
    welcome: {
      title: '欢迎！先带你看一圈',
      body: '我们会逐个介绍按钮的作用，很快就好。点“下一步”或点屏幕任意位置继续；已经会用的话点“跳过”即可。',
    },
    newEvent: {
      title: '先创建一个活动',
      body: '一场拍摄就是一个活动，例如“城市跑 2026”。点这里输入名称，系统会自动生成给来宾的链接和二维码。',
    },
    uploadFirst: {
      title: '上传照片前，先选活动',
      body: '点这里后会先问你照片放进哪个活动。先选对活动，再选照片。只有放在活动里的照片，来宾才能看到并通过人脸找到。还没有活动就先创建一个。',
    },
    cardOpen: {
      title: '点封面进入活动',
      body: '里面是这个活动的所有照片。在里面上传，照片一定会进到这个活动。',
    },
    cardEdit: {
      title: '铅笔 = 编辑活动',
      body: '修改名称、设置封面和密码，或决定来宾能看到全部照片还是只看到自己的。',
    },
    cardPublish: {
      title: '眼睛 = 开放或关闭查看',
      body: '还不想让人看到照片就先关闭，准备好再打开。链接和二维码不变，不用重新发送。',
    },
    cardQr: {
      title: '给来宾扫的二维码',
      body: '点这里保存二维码，可以打印放在现场或发给客户，扫一下就能打开这个活动的照片。',
    },
    cardCopyLink: {
      title: '复制链接发给客户',
      body: '点一下就复制好了，直接粘贴到 LINE、Facebook 等即可。',
    },
    cardStats: {
      title: '看看来了多少人',
      body: '可以看到访问人数、人脸扫描次数和下载了多少照片。',
    },
    cardDownload: {
      title: '下载整个活动',
      body: '系统会把所有照片打包成一个 zip 文件，照片多时需要等一会儿。',
    },
    cardTrash: {
      title: '删除活动',
      body: '活动和照片会移到回收站，不会马上消失。点错了可以到“回收站”恢复。',
    },
    cardMenu: {
      title: '三个点 = 其他所有功能',
      body: '二维码、复制链接、关闭查看、下载整个活动和删除都在这里。',
    },
    overview: {
      title: '所有活动的总览',
      body: '大致看看最近的访问、下载和上传数量。右上角可以切换天数。',
    },
    filter: {
      title: '活动太多找不到？',
      body: '输入名称搜索，或只看已开放或已关闭的活动。',
    },
    navOpen: {
      title: '全部菜单在这里',
      body: '最近照片、分享页设计、打印订单、回收站等。第一次进入每个页面都会有教程。',
    },
    navRecent: {
      title: '最近',
      body: '所有活动中刚上传的照片。可以检查是否传全，也可以选多张一起改名或删除。',
    },
    navDesigns: {
      title: '设计分享页',
      body: '设计来宾打开链接时看到的首页：加上标志、换颜色和背景。',
    },
    navSync: {
      title: '文件夹同步',
      body: '选好电脑里的一个文件夹，新照片放进去就会自动上传。适合活动中用 Lightroom 修图的人。',
    },
    navPrint: {
      title: '打印订单',
      body: '如果现场提供打印，来宾用手机下单，订单会出现在这里。',
    },
    navTrash: {
      title: '回收站',
      body: '删错了东西，在永久删除之前可以来这里恢复。',
    },
    packageChip: {
      title: '套餐还剩多少',
      body: '这里显示剩余天数和已用照片数。快用完时点按钮购买天数或照片数。',
    },
    account: {
      title: '你的账户',
      body: '修改密码、切换语言或退出登录，点这个圆圈。',
    },
    again: {
      title: '忘了可以随时再看',
      body: '任何时候点这里，都会再次介绍当前页面的用法。',
    },
    eventUpload: {
      title: '上传到这个活动',
      body: '你现在就在这个活动里，选多少张照片都会进到这里。点之前先确认上方的活动名称。',
    },
    eventDrop: {
      title: '用电脑可以直接拖进来',
      body: '把照片或整个文件夹拖到本页即可。支持 JPG、PNG、WebP、MP4 和 MOV；RAW 和 HEIC 需要先转成 JPG。',
    },
    eventWait: {
      title: '上传时请不要关闭页面',
      body: '关掉标签页或电脑，还没传完的照片就会停住。请等底部的上传面板显示全部完成。之后系统会自动处理照片并识别人脸，照片多时需要更久。',
    },
    eventSelect: {
      title: '一次选多张照片',
      body: '勾选照片后会出现工具栏，可以一起改名、移动或删除。用电脑时按住 Shift 再点另一张，可选中中间所有照片。',
    },
    eventFileMenu: {
      title: '照片上的三个点',
      body: '下载原图、改名、移到其他活动、设为封面或删除这张照片。',
    },
    eventBack: {
      title: '返回总览',
      body: '点这里的“活动”回到所有活动。',
    },
    editorName: {
      title: '活动名称',
      body: '来宾也会看到这个名称。修改后别忘了点右下角的“保存”。',
    },
    editorCover: {
      title: '封面',
      body: '可以上传一张竖图，或从活动照片中选择。不选的话，系统会用第一张照片。',
    },
    editorLink: {
      title: '这个活动的链接',
      body: '复制后直接发给客户。旁边的按钮可以暂时关闭查看，重新打开后还是同一个链接。',
    },
    editorMode: {
      title: '来宾能看到什么',
      body: '可以让所有人看到全部照片，也可以让来宾先扫脸、只看到自己的照片。想保护隐私就选扫脸。',
    },
    editorDownload: {
      title: '允许下载吗',
      body: '勾选后来宾可以下载，并可选择社交媒体尺寸或原图。只想让人看就取消勾选。',
    },
    editorPassword: {
      title: '设置密码',
      body: '勾选并输入密码后，拿到链接的人要先输入密码才能查看。',
    },
    editorExpiry: {
      title: '设置链接的最后一天',
      body: '过了这一天链接会自动关闭，你的照片都还在。',
    },
    editorSettingsSave: {
      title: '设置好后要点这里',
      body: '查看方式、下载、密码和有效期，点了这个按钮才会生效。',
    },
    editorDesign: {
      title: '首页的样子',
      body: '选择来宾打开链接时看到的设计，选了马上生效。想自己做，请到“设计分享页”。',
    },
    editorDisplay: {
      title: '现场照片屏幕',
      body: '在现场的电视或显示器上打开，最新照片会自动出现，并带有二维码供来宾扫描。',
    },
    editorSave: {
      title: '保存活动名称',
      body: '这个按钮保存活动名称。封面和设计在选择时就会自动保存。',
    },
    statsRange: {
      title: '选择要看的天数',
      body: '在这里切换天数，整页数字都会跟着变。',
    },
    statsTiles: {
      title: '主要数字',
      body: '来了多少人、扫脸多少次、下载了多少。数字可能比实际晚几分钟。',
    },
    statsChart: {
      title: '每日图表',
      body: '看看哪天人最多。图表上方可以切换访问、扫脸或下载。',
    },
    statsJourney: {
      title: '来宾接着做了什么',
      body: '所有访客中，有多少人扫了脸，又有多少人下载了照片。',
    },
    recentIntro: {
      title: '刚上传的照片',
      body: '所有活动的最新照片，最新的在最上面。可以用来检查刚传的照片是否齐全。',
    },
    recentStatus: {
      title: '照片都传好了吗？',
      body: '这里显示成功、进行中和未成功的数量。点“未成功”就能看到哪些照片需要重新上传。',
    },
    recentEvent: {
      title: '按活动查看',
      body: '选择一个活动，照片的顺序就和来宾在分享页看到的一样。',
    },
    recentSelectAll: {
      title: '一次全选',
      body: '点这里选中所有显示的照片，也可以逐张勾选。选中后会出现改名和删除按钮。',
    },
    designsCreate: {
      title: '新建设计',
      body: '选一个喜欢的模板，再换成你的图片、文字和颜色，不用从零开始。',
    },
    designsCard: {
      title: '点图片进行编辑',
      body: '你做过的设计都在这里，点预览图继续修改。正在使用它的活动也会一起更新。',
    },
    designsMenu: {
      title: '设为默认',
      body: '点三个点，设为默认后，新活动会自动使用这个设计。复制、改名和删除也在这里。',
    },
    designerPanels: {
      title: '从左边拿素材',
      body: '选择模板，添加文字、形状或自己的图片，或更换背景。',
    },
    designerStage: {
      title: '中间就是来宾看到的页面',
      body: '点任意元素可以拖动，拉边角可以调整大小。双击文字可以修改。',
    },
    designerProperties: {
      title: '在右边调整细节',
      body: '先选中一个元素，它的颜色、大小和字体就会显示在这里。',
    },
    designerPhotos: {
      title: '是否显示全部照片',
      body: '取消勾选后，来宾看不到全部照片，需要先扫脸才能看到自己的。',
    },
    designerUndo: {
      title: '做错了可以撤销',
      body: '左箭头撤销，右箭头重做，不用担心弄坏。',
    },
    designerPreview: {
      title: '使用前先预览',
      body: '看看在来宾手机上的样子。修改会自动保存，状态显示在名称旁边。',
    },
    syncSource: {
      title: '1. 选择电脑里的文件夹',
      body: '选择照片会进入的文件夹，例如 Lightroom 的导出文件夹，然后允许网页读取。',
    },
    syncDestination: {
      title: '2. 选择目标活动',
      body: '选择照片要进入哪个活动。不选就不能开始，这样照片不会落在活动之外，让来宾找不到。',
    },
    syncOptions: {
      title: '3. 要包含已有照片吗',
      body: '勾选后，文件夹里已有的照片也会上传；取消勾选则只上传新照片。',
    },
    syncStart: {
      title: '4. 点开始，然后继续工作',
      body: '新照片会自动上传。只要保持这个标签页打开，并且不要让电脑休眠。',
    },
    syncStatus: {
      title: '查看上传进度',
      body: '这里显示是否正在运行、已上传多少、还有多少在等待、哪些失败了。下面可以暂停或停止。',
    },
    syncWatermark: {
      title: '自动加水印或边框',
      body: '设置标志或边框后，每张同步的照片都会加上。电脑里的原图不会改变。',
    },
    printEnable: {
      title: '先开启打印订单',
      body: '勾选后，来宾看照片时才会有打印按钮。设置完记得点下面的保存。',
    },
    printApproval: {
      title: '直接打印还是先审核',
      body: '自动：下单后立即排队打印。手动审核：每一张你都可以先看过。',
    },
    printLimit: {
      title: '限制每台手机的数量',
      body: '避免一个人下单太多：设置每台手机在一个活动中最多可以打印几张。',
    },
    printSizes: {
      title: '你有的纸张尺寸',
      body: '只勾选你有纸的尺寸，来宾只能从中选择。',
    },
    printStation: {
      title: '连接打印机的电脑',
      body: '只在连接打印机的电脑上勾选，并保持本页打开，排队的照片会一张一张打印出来。',
    },
    printOrders: {
      title: '来宾的订单',
      body: '可以按状态查看。等待你审核的订单会显示红色数字。',
    },
    trashRestore: {
      title: '恢复误删的内容',
      body: '勾选想找回的照片或活动，再点这里，就会回到原来的位置。',
    },
    trashEmpty: {
      title: '永久删除，请小心',
      body: '点了之后回收站里的内容会彻底消失，无法恢复。不点的话，系统会在照片下方显示的日期自动删除。',
    },
    packageCurrent: {
      title: '当前套餐',
      body: '可以看到能用到哪天，以及还能上传多少张照片。',
    },
    packageDays: {
      title: '购买更多天数',
      body: '活动还没结束但天数快用完了？选择要增加的天数，客户的链接可以继续使用。',
    },
    packagePhotos: {
      title: '购买更多照片数',
      body: '照片数快满了但还有天数？可以只买照片数。',
    },
    packagePlans: {
      title: '续订套餐',
      body: '天数和照片都想增加，就在这里续订整个套餐。',
    },
  },
};
