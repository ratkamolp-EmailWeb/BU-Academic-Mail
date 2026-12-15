import {
  AllowlistUser,
  EmailDraft,
  EmailTemplate,
  ListScope,
  MailingList,
  MockCurrentUser,
  RecipientDisplayMode,
  SendHistoryRecord,
  SendStatus,
  UserRole,
} from '../types/mail';

export const MOCK_STAFF_USER: MockCurrentUser = {
  uid: 'mock-staff-001',
  email: 'ratkamol.p@bu.ac.th',
  displayName: 'รัตน์กมล ปัญญาวุฒิ',
  department: 'สำนักวิชาการ',
  role: UserRole.STAFF,
};

export const MOCK_ADMIN_USER: MockCurrentUser = {
  uid: 'mock-admin-001',
  email: 'admin.academic@bu.ac.th',
  displayName: 'ดร.สุรชัย วัฒนากูล',
  department: 'สำนักวิชาการ',
  role: UserRole.ADMIN,
};

export const MOCK_PERSONAS: MockCurrentUser[] = [MOCK_STAFF_USER, MOCK_ADMIN_USER];

export const MOCK_CURRENT_USER: MockCurrentUser = MOCK_STAFF_USER;

export const INITIAL_SHARED_LISTS: MailingList[] = [
  {
    id: 'list-bu',
    name: 'BU-list',
    scope: ListScope.SHARED,
    description: 'รายชื่อผู้บริหารและหัวหน้าสาขาทุกคณะ (ประกาศระดับมหาวิทยาลัย)',
    recipientDisplayMode: RecipientDisplayMode.GOOGLE_GROUP,
    googleGroupEmail: 'bu-academic-all@bu.ac.th',
    subjectSuffix: 'BU',
    active: true,
    updatedAt: '2026-12-12 09:30',
    createdBy: 'admin.academic@bu.ac.th',
    members: [
      { id: 'm-bu-1', email: 'somchai.w@bu.ac.th', displayName: 'ผศ.ดร.สมชาย วงศ์สุวรรณ', department: 'คณะบัญชี' },
      { id: 'm-bu-2', email: 'nattapong.k@bu.ac.th', displayName: 'รศ.ดร.ณัฐพงษ์ กิตติคุณ', department: 'คณะบริหารธุรกิจ' },
      { id: 'm-bu-3', email: 'siriporn.t@bu.ac.th', displayName: 'ดร.ศิริพร ธนากูล', department: 'คณะวิศวกรรมศาสตร์' },
      { id: 'm-bu-4', email: 'anchalee.s@bu.ac.th', displayName: 'อ.อัญชลี ศรีสวัสดิ์', department: 'คณะนิเทศศาสตร์' },
    ],
  },
  {
    id: 'list-ac',
    name: 'AC',
    scope: ListScope.SHARED,
    description: 'คณาจารย์และเจ้าหน้าที่ประสานงานหลักสูตร คณะบัญชี',
    recipientDisplayMode: RecipientDisplayMode.EXPAND_MEMBERS,
    subjectSuffix: 'AC',
    active: true,
    updatedAt: '2026-12-10 14:15',
    createdBy: 'admin.academic@bu.ac.th',
    members: [
      { id: 'm-ac-1', email: 'somchai.w@bu.ac.th', displayName: 'ผศ.ดร.สมชาย วงศ์สุวรรณ', department: 'คณะบัญชี' },
      { id: 'm-ac-2', email: 'kanokwan.p@bu.ac.th', displayName: 'อ.กนกวรรณ พิทักษ์', department: 'คณะบัญชี' },
      { id: 'm-ac-3', email: 'thanawat.c@bu.ac.th', displayName: 'อ.ธนวัฒน์ ชัยมงคล', department: 'คณะบัญชี' },
      { id: 'm-ac-4', email: 'waraporn.l@bu.ac.th', displayName: 'คุณวราภรณ์ เลิศกิจ', department: 'คณะบัญชี' },
    ],
  },
  {
    id: 'list-ba',
    name: 'BA',
    scope: ListScope.SHARED,
    description: 'คณาจารย์ประจำหลักสูตรบริหารธุรกิจและตัวแทนสาขา คณะบริหารธุรกิจ',
    recipientDisplayMode: RecipientDisplayMode.EXPAND_MEMBERS,
    subjectSuffix: 'BA',
    active: true,
    updatedAt: '2026-12-09 11:20',
    createdBy: 'admin.academic@bu.ac.th',
    members: [
      { id: 'm-ba-1', email: 'nattapong.k@bu.ac.th', displayName: 'รศ.ดร.ณัฐพงษ์ กิตติคุณ', department: 'คณะบริหารธุรกิจ' },
      { id: 'm-ba-2', email: 'pimchanok.r@bu.ac.th', displayName: 'ดร.พิมพ์ชนก รัตนากร', department: 'คณะบริหารธุรกิจ' },
      { id: 'm-ba-3', email: 'ekkarin.m@bu.ac.th', displayName: 'อ.เอกรินทร์ มั่นคง', department: 'คณะบริหารธุรกิจ' },
    ],
  },
  {
    id: 'list-qa',
    name: 'QA-Coordinators',
    scope: ListScope.SHARED,
    description: 'ผู้ประสานงานประกันคุณภาพการศึกษา AUN-QA ทุกคณะ',
    recipientDisplayMode: RecipientDisplayMode.GOOGLE_GROUP,
    googleGroupEmail: 'qa-coordinators@bu.ac.th',
    subjectSuffix: 'QA',
    active: true,
    updatedAt: '2026-12-05 16:45',
    createdBy: 'admin.academic@bu.ac.th',
    members: [
      { id: 'm-qa-1', email: 'kanokwan.p@bu.ac.th', displayName: 'อ.กนกวรรณ พิทักษ์', department: 'คณะบัญชี' },
      { id: 'm-qa-2', email: 'pimchanok.r@bu.ac.th', displayName: 'ดร.พิมพ์ชนก รัตนากร', department: 'คณะบริหารธุรกิจ' },
      { id: 'm-qa-3', email: 'siriporn.t@bu.ac.th', displayName: 'ดร.ศิริพร ธนากูล', department: 'คณะวิศวกรรมศาสตร์' },
    ],
  },
];

export const INITIAL_PERSONAL_LISTS: MailingList[] = [
  {
    id: 'plist-curriculum',
    name: 'คณะกรรมการปรับปรุงหลักสูตร 2569',
    scope: ListScope.PERSONAL,
    ownerUid: MOCK_CURRENT_USER.uid,
    description: 'รายชื่อผู้ทรงคุณวุฒิและอาจารย์ร่วมประชุมพิจารณาหลักสูตรปรับปรุง',
    recipientDisplayMode: RecipientDisplayMode.EXPAND_MEMBERS,
    subjectSuffix: 'หลักสูตร 69',
    active: true,
    updatedAt: '2026-12-14 10:05',
    createdBy: MOCK_CURRENT_USER.email,
    members: [
      { id: 'pm-1', email: 'somchai.w@bu.ac.th', displayName: 'ผศ.ดร.สมชาย วงศ์สุวรรณ', department: 'คณะบัญชี' },
      { id: 'pm-2', email: 'pimchanok.r@bu.ac.th', displayName: 'ดร.พิมพ์ชนก รัตนากร', department: 'คณะบริหารธุรกิจ' },
      { id: 'pm-3', email: 'patchara.n@bu.ac.th', displayName: 'ผศ.พัชรา นภาวรรณ', department: 'สำนักวิชาการ' },
    ],
  },
  {
    id: 'plist-advisors',
    name: 'อาจารย์ที่ปรึกษาชั้นปีที่ 1',
    scope: ListScope.PERSONAL,
    ownerUid: MOCK_CURRENT_USER.uid,
    description: 'กลุ่มส่งเอกสารติดตามผลการลงทะเบียนนักศึกษาใหม่',
    recipientDisplayMode: RecipientDisplayMode.EXPAND_MEMBERS,
    subjectSuffix: 'Advisor-Y1',
    active: true,
    updatedAt: '2026-12-01 15:40',
    createdBy: MOCK_CURRENT_USER.email,
    members: [
      { id: 'pm-4', email: 'thanawat.c@bu.ac.th', displayName: 'อ.ธนวัฒน์ ชัยมงคล', department: 'คณะบัญชี' },
      { id: 'pm-5', email: 'ekkarin.m@bu.ac.th', displayName: 'อ.เอกรินทร์ มั่นคง', department: 'คณะบริหารธุรกิจ' },
    ],
  },
  {
    id: 'plist-admin-external',
    name: 'ผู้ทรงคุณวุฒิภายนอก (ส่วนตัว Admin)',
    scope: ListScope.PERSONAL,
    ownerUid: MOCK_ADMIN_USER.uid,
    description: 'รายชื่อผู้ทรงคุณวุฒิภายนอกสำหรับการประเมินหลักสูตรระดับบัณฑิตศึกษา',
    recipientDisplayMode: RecipientDisplayMode.EXPAND_MEMBERS,
    subjectSuffix: 'ผู้ทรงคุณวุฒิ',
    active: true,
    updatedAt: '2026-12-13 11:30',
    createdBy: MOCK_ADMIN_USER.email,
    members: [
      { id: 'pm-adm-1', email: 'vichai.ext@external.ac.th', displayName: 'ศ.ดร.วิชัย รุ่งเรือง', department: 'ผู้ทรงคุณวุฒิภายนอก' },
      { id: 'pm-adm-2', email: 'supaporn.ext@external.ac.th', displayName: 'รศ.ดร.สุภาพร วงศ์ไพศาล', department: 'ผู้ทรงคุณวุฒิภายนอก' },
    ],
  },
];

export const INITIAL_DRAFTS: EmailDraft[] = [
  {
    id: 'draft-1',
    ownerUid: MOCK_CURRENT_USER.uid,
    subject: 'ขอความอนุเคราะห์ส่งข้อมูล มคอ.3 และ มคอ.4 ภาคการศึกษาที่ 2/2569',
    bodyHtml:
      '<p>เรียน คณบดีและผู้ประสานงานหลักสูตรทุกท่าน</p><p>สำนักวิชาการขอความอนุเคราะห์จัดส่งเอกสาร มคอ.3 และ มคอ.4 ประจำภาคการศึกษาที่ 2/2569 ภายในวันที่ 25 ธันวาคม 2569 เพื่อรวบรวมเข้าสู่ระบบฐานข้อมูลกลางต่อไป</p><p>จึงเรียนมาเพื่อโปรดพิจารณา</p>',
    to: [
      { id: 'tok-1', type: 'list', listId: 'list-ac', label: 'AC' },
      { id: 'tok-2', type: 'list', listId: 'list-ba', label: 'BA' },
    ],
    cc: [{ id: 'tok-3', type: 'email', email: 'dean.academic@bu.ac.th', label: 'dean.academic@bu.ac.th', isValid: true }],
    bcc: [],
    attachments: [
      {
        id: 'att-draft-1',
        name: 'คู่มือการจัดส่ง_มคอ3_2569.pdf',
        sizeBytes: 428190,
        mimeType: 'application/pdf',
        scope: 'common',
      },
    ],
    updatedAt: '2026-12-14 16:20',
  },
  {
    id: 'draft-2',
    ownerUid: MOCK_CURRENT_USER.uid,
    subject: 'แจ้งกำหนดการประชุมคณะกรรมการปรับปรุงหลักสูตร ครั้งที่ 3/2569',
    bodyHtml:
      '<p>เรียน คณะกรรมการทุกท่าน</p><p>ขอแจ้งกำหนดการประชุมพิจารณารายละเอียดหลักสูตรปรับปรุงในวันศุกร์ที่ 18 ธันวาคม 2569 เวลา 13:30 น. ณ ห้องประชุมสำนักวิชาการ</p>',
    to: [{ id: 'tok-4', type: 'list', listId: 'plist-curriculum', label: 'คณะกรรมการปรับปรุงหลักสูตร 2569' }],
    cc: [],
    bcc: [],
    attachments: [],
    updatedAt: '2026-12-11 11:05',
  },
  {
    id: 'draft-admin-1',
    ownerUid: MOCK_ADMIN_USER.uid,
    subject: 'เรียนเชิญผู้ทรงคุณวุฒิพิจารณาหลักสูตรใหม่ ปีการศึกษา 2569',
    bodyHtml:
      '<p>เรียน ผู้ทรงคุณวุฒิทุกท่าน</p><p>สำนักวิชาการขอเรียนเชิญท่านพิจารณาร่างหลักสูตรระดับบัณฑิตศึกษา ประจำปีการศึกษา 2569</p>',
    to: [
      {
        id: 'tok-adm-1',
        type: 'list',
        listId: 'plist-admin-external',
        label: 'ผู้ทรงคุณวุฒิภายนอก (ส่วนตัว Admin)',
      },
    ],
    cc: [],
    bcc: [],
    attachments: [],
    updatedAt: '2026-12-14 09:40',
  },
];

export const INITIAL_TEMPLATES: EmailTemplate[] = [
  {
    id: 'tpl-1',
    ownerUid: MOCK_CURRENT_USER.uid,
    name: 'ขอความอนุเคราะห์ส่งเอกสาร มคอ.',
    subject: 'ขอความอนุเคราะห์ส่งข้อมูล มคอ. ประจำภาคการศึกษาที่ ...',
    bodyHtml:
      '<p>เรียน หัวหน้าสาขาและผู้ประสานงานหลักสูตร</p><p>สำนักวิชาการขอความอนุเคราะห์จัดส่งเอกสาร มคอ. ประจำภาคการศึกษาตามกำหนดการที่แนบมานี้ ภายในวันที่ [ระบุวันที่]</p><p>หากมีข้อสงสัยเพิ่มเติมสามารถติดต่อสำนักวิชาการได้ที่อีเมลตอบกลับฉบับนี้</p><p>ขอแสดงความนับถือ<br/>สำนักวิชาการ</p>',
    updatedAt: '2026-12-08 09:15',
  },
  {
    id: 'tpl-2',
    ownerUid: MOCK_CURRENT_USER.uid,
    name: 'เชิญประชุมวิชาการ / คณะกรรมการ',
    subject: 'ขอเชิญเข้าร่วมประชุม [ระบุชื่อการประชุม] ครั้งที่ .../2569',
    bodyHtml:
      '<p>เรียน คณะกรรมการและผู้เกี่ยวข้องทุกท่าน</p><p>สำนักวิชาการขอเรียนเชิญท่านเข้าร่วมประชุมในวัน [ระบุวัน] เวลา [ระบุเวลา] ณ [ระบุสถานที่/ลิงก์ประชุมออนไลน์]</p><p>พร้อมกันนี้ได้แนบระเบียบวาระการประชุมมาเพื่อโปรดพิจารณาล่วงหน้า</p><p>จึงเรียนมาเพื่อโปรดพิจารณาเข้าร่วมประชุม</p>',
    updatedAt: '2026-11-29 14:50',
  },
  {
    id: 'tpl-3',
    ownerUid: MOCK_CURRENT_USER.uid,
    name: 'แจ้งเวียนประกาศปฏิทินการศึกษา',
    subject: 'แจ้งเวียนปฏิทินการศึกษาและกำหนดการลงทะเบียน ประจำปีการศึกษา 2569',
    bodyHtml:
      '<p>เรียน คณาจารย์และบุคลากรทุกท่าน</p><p>สำนักวิชาการขอแจ้งเวียนประกาศปฏิทินการศึกษาฉบับปรับปรุง เพื่อให้ทุกคณะใช้เป็นแนวทางในการดำเนินการจัดการเรียนการสอนและให้คำปรึกษานักศึกษา</p>',
    updatedAt: '2026-11-20 10:00',
  },
  {
    id: 'tpl-admin-1',
    ownerUid: MOCK_ADMIN_USER.uid,
    name: 'หนังสือเชิญผู้ทรงคุณวุฒิ (เทมเพลตส่วนตัว Admin)',
    subject: 'ขอเรียนเชิญเป็นกรรมการผู้ทรงคุณวุฒิพิจารณาหลักสูตร',
    bodyHtml:
      '<p>กราบเรียน ผู้ทรงคุณวุฒิ</p><p>สำนักวิชาการขอความอนุเคราะห์เรียนเชิญท่านเป็นกรรมการผู้ทรงคุณวุฒิวิพากษ์หลักสูตร</p>',
    updatedAt: '2026-12-09 13:15',
  },
];

export const INITIAL_SEND_HISTORY: SendHistoryRecord[] = [
  {
    id: 'hist-101',
    ownerUid: MOCK_CURRENT_USER.uid,
    subject: 'แจ้งกำหนดส่งเกรดปลายภาค ภาคการศึกษาที่ 1/2569 [AC]',
    bodyTextSearch:
      'ขอแจ้งกำหนดการส่งผลการศึกษาปลายภาค ภาคการศึกษาที่ 1/2569 ผ่านระบบทะเบียนภายในวันที่ 15 ธันวาคม 2569',
    bodyHtml:
      '<p>เรียน คณาจารย์คณะบัญชีทุกท่าน</p><p>ขอแจ้งกำหนดการส่งผลการศึกษาปลายภาค ภาคการศึกษาที่ 1/2569 ผ่านระบบทะเบียนภายในวันที่ 15 ธันวาคม 2569 เวลา 16:30 น.</p>',
    to: ['somchai.w@bu.ac.th', 'kanokwan.p@bu.ac.th', 'thanawat.c@bu.ac.th', 'waraporn.l@bu.ac.th'],
    cc: ['academic.dean@bu.ac.th'],
    bcc: [],
    listIds: ['list-ac'],
    listNames: ['AC'],
    recipientCount: 5,
    attachmentNames: ['ขั้นตอนการส่งเกรด_1_2569.pdf'],
    status: SendStatus.SENT,
    sentAt: '2026-12-14T10:15:00',
    deliveryDetails: [
      { recipient: 'somchai.w@bu.ac.th', listName: 'AC', field: 'to', status: 'Sent' },
      { recipient: 'kanokwan.p@bu.ac.th', listName: 'AC', field: 'to', status: 'Sent' },
      { recipient: 'thanawat.c@bu.ac.th', listName: 'AC', field: 'to', status: 'Sent' },
      { recipient: 'waraporn.l@bu.ac.th', listName: 'AC', field: 'to', status: 'Sent' },
      { recipient: 'academic.dean@bu.ac.th', field: 'cc', status: 'Sent' },
    ],
  },
  {
    id: 'hist-102',
    ownerUid: MOCK_CURRENT_USER.uid,
    subject: 'สรุปผลการประเมินคุณภาพหลักสูตร AUN-QA รอบไตรมาส 4 [QA]',
    bodyTextSearch:
      'นำส่งสรุปผลการประเมินคุณภาพหลักสูตรตามเกณฑ์ AUN-QA และข้อเสนอแนะจากคณะกรรมการประเมินภายใน',
    bodyHtml:
      '<p>เรียน ผู้ประสานงานประกันคุณภาพทุกคณะ</p><p>ขอนำส่งสรุปผลการประเมินคุณภาพหลักสูตรตามเกณฑ์ AUN-QA และข้อเสนอแนะจากคณะกรรมการประเมินภายใน</p>',
    to: ['qa-coordinators@bu.ac.th'],
    cc: [],
    bcc: ['patchara.n@bu.ac.th'],
    listIds: ['list-qa'],
    listNames: ['QA-Coordinators'],
    recipientCount: 2,
    attachmentNames: ['รายงาน_AUN_QA_Q4.xlsx', 'แบบฟอร์มแก้ไขข้อบกพร่อง.docx'],
    status: SendStatus.PARTIAL_FAILURE,
    sentAt: '2026-12-10T15:42:00',
    errorSummary: 'ผู้รับ BCC 1 รายการไม่สามารถรับไฟล์แนบขนาดเกินที่ตั้งค่าไว้ (mock sample)',
    deliveryDetails: [
      { recipient: 'qa-coordinators@bu.ac.th', listName: 'QA-Coordinators', field: 'to', status: 'Sent' },
      {
        recipient: 'patchara.n@bu.ac.th',
        field: 'bcc',
        status: 'Failed',
        message: 'กล่องข้อความปลายทางตอบกลับข้อผิดพลาดชั่วคราว',
      },
    ],
  },
  {
    id: 'hist-103',
    ownerUid: MOCK_CURRENT_USER.uid,
    subject: 'ขอเชิญร่วมอบรมการใช้งานระบบจัดการหลักสูตรใหม่ [BU]',
    bodyTextSearch:
      'สำนักวิชาการจัดอบรมเชิงปฏิบัติการการใช้งานระบบจัดการหลักสูตรเวอร์ชันใหม่สำหรับหัวหน้าสาขาและผู้ประสานงาน',
    bodyHtml:
      '<p>เรียน ผู้บริหารและหัวหน้าสาขาทุกคณะ</p><p>สำนักวิชาการจัดอบรมเชิงปฏิบัติการการใช้งานระบบจัดการหลักสูตรเวอร์ชันใหม่ในวันที่ 22 ธันวาคม 2569</p>',
    to: ['bu-academic-all@bu.ac.th'],
    cc: ['nattapong.k@bu.ac.th'],
    bcc: [],
    listIds: ['list-bu'],
    listNames: ['BU-list'],
    recipientCount: 2,
    attachmentNames: ['กำหนดการอบรม_หลักสูตร.pdf'],
    status: SendStatus.SENT,
    sentAt: '2026-12-04T09:05:00',
    deliveryDetails: [
      { recipient: 'bu-academic-all@bu.ac.th', listName: 'BU-list', field: 'to', status: 'Sent' },
      { recipient: 'nattapong.k@bu.ac.th', field: 'cc', status: 'Sent' },
    ],
  },
  {
    id: 'hist-104',
    ownerUid: MOCK_CURRENT_USER.uid,
    subject: 'แจ้งยกเลิกตารางสอบกลางภาครายวิชาเลือกเสรี [BA]',
    bodyTextSearch:
      'เนื่องจากมีการปรับเปลี่ยนห้องสอบกลางภาค จึงขอแจ้งยกเลิกตารางเดิมและรอประกาศฉบับใหม่ในวันพรุ่งนี้',
    bodyHtml:
      '<p>เรียน คณาจารย์คณะบริหารธุรกิจ</p><p>เนื่องจากมีการปรับเปลี่ยนห้องสอบกลางภาค จึงขอแจ้งยกเลิกตารางเดิมและรอประกาศฉบับใหม่</p>',
    to: ['nattapong.k@bu.ac.th', 'pimchanok.r@bu.ac.th', 'ekkarin.m@bu.ac.th'],
    cc: [],
    bcc: [],
    listIds: ['list-ba'],
    listNames: ['BA'],
    recipientCount: 3,
    attachmentNames: [],
    status: SendStatus.FAILED,
    sentAt: '2026-11-28T17:30:00',
    errorSummary: 'การเชื่อมต่อบริการส่งอีเมลหมดเวลา (Mock Failure Sample)',
    deliveryDetails: [
      { recipient: 'nattapong.k@bu.ac.th', listName: 'BA', field: 'to', status: 'Failed', message: 'Timeout' },
      { recipient: 'pimchanok.r@bu.ac.th', listName: 'BA', field: 'to', status: 'Failed', message: 'Timeout' },
      { recipient: 'ekkarin.m@bu.ac.th', listName: 'BA', field: 'to', status: 'Failed', message: 'Timeout' },
    ],
  },
  {
    id: 'hist-admin-201',
    ownerUid: MOCK_ADMIN_USER.uid,
    subject: 'นัดหมายประชุมคณะกรรมการบริหารสำนักวิชาการ ประจำเดือนธันวาคม [BU]',
    bodyTextSearch:
      'ขอแจ้งวาระการประชุมคณะกรรมการบริหารสำนักวิชาการ และส่งเอกสารประกอบการประชุมล่วงหน้า',
    bodyHtml:
      '<p>เรียน คณะกรรมการบริหารสำนักวิชาการ</p><p>ขอแจ้งวาระการประชุมคณะกรรมการบริหารสำนักวิชาการ ประจำเดือนธันวาคม 2569</p>',
    to: ['bu-academic-all@bu.ac.th'],
    cc: [],
    bcc: [],
    listIds: ['list-bu'],
    listNames: ['BU-list'],
    recipientCount: 1,
    attachmentNames: ['วาระประชุม_ธค_2569.pdf'],
    status: SendStatus.SENT,
    sentAt: '2026-12-12T14:00:00',
    deliveryDetails: [
      { recipient: 'bu-academic-all@bu.ac.th', listName: 'BU-list', field: 'to', status: 'Sent' },
    ],
  },
];

export const INITIAL_ALLOWLIST_USERS: AllowlistUser[] = [
  {
    id: 'u-1',
    email: 'admin.academic@bu.ac.th',
    displayName: 'ดร.สุรชัย วัฒนากูล',
    role: UserRole.ADMIN,
    active: true,
    department: 'สำนักวิชาการ',
    updatedAt: '2026-12-01 09:00',
  },
  {
    id: 'u-2',
    email: 'ratkamol.p@bu.ac.th',
    displayName: 'รัตน์กมล ปัญญาวุฒิ',
    role: UserRole.STAFF,
    active: true,
    department: 'สำนักวิชาการ',
    updatedAt: '2026-12-03 11:20',
  },
  {
    id: 'u-3',
    email: 'patchara.n@bu.ac.th',
    displayName: 'ผศ.พัชรา นภาวรรณ',
    role: UserRole.STAFF,
    active: true,
    department: 'สำนักวิชาการ (งานหลักสูตร)',
    updatedAt: '2026-12-05 14:10',
  },
  {
    id: 'u-4',
    email: 'kanya.b@bu.ac.th',
    displayName: 'คุณกัญญา บุญมี',
    role: UserRole.STAFF,
    active: false,
    department: 'สำนักวิชาการ (งานทะเบียน)',
    updatedAt: '2026-11-18 16:45',
  },
];
