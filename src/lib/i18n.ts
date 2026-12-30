import type { Category, ErrorCode } from './types.ts';

export type Lang = 'en' | 'ur';
export const LANG_COOKIE = 'sh_lang';

const en = {
  appName: 'Sialvey House', tagline: 'Our household khata',
  dashboard: 'Dashboard', addExpense: 'Add Expense', addIncome: 'Add Income', history: 'Khata History',
  budget: 'Monthly Budget', reports: 'Reports', settings: 'Settings', more: 'More', logout: 'Lock',
  pinTitle: 'Enter family PIN', pin: 'PIN', unlock: 'Open', checking: 'Checking…', monthDetails: 'Month details and charts', filters: 'Filters', offline: 'No internet. Nothing can be saved until it is back.', addHome: 'On your phone, open the browser menu and choose “Add to Home screen” to use this like an app.', gOverview: 'Overview', gEntries: 'Entries', gManage: 'Manage', hDashboard: 'Your household money at a glance.', hExpense: 'Write down what was spent. Amount, category, then save.', hIncome: 'Write down money that came in.', hHistory: 'Every record. Search, correct or remove entries here.', hBudget: 'Set a monthly limit for each category.', hReports: 'Compare months and download a copy.', hSettings: 'Language, PIN, backup and old records.', sixMonths: 'Last 6 months', whereMoney: 'Where the money went', vsLast: '{n} from last month', noLast: 'Nothing recorded last month', budgetUsed: 'Budget used', leftOf: '{a} left', dailyAvg: 'Average spent per day', biggest: 'Biggest expense', entries: 'Records this month', monthSoFar: 'This month so far', latest: 'Latest records', records: 'Records', net: 'Difference', catBudgetLeft: '{a} left in this category’s budget.', catBudgetOver: 'This category is {a} over its budget.', feat1: 'Write an expense in a few seconds', feat2: 'See what is left this month', feat3: 'English and Urdu', erase: 'Erase',
  income: 'Income', expense: 'Expense', balance: 'Remaining balance',
  totalIncome: 'Total income', totalExpenses: 'Total expenses',
  monthlyBudget: 'Monthly budget', spent: 'Spent', remaining: 'Remaining', overBy: 'Over by',
  noBudget: 'No budget set', recent: 'Recent transactions', viewAll: 'View all',
  comparison: 'Income and expenses', thisMonth: 'Selected month', lastMonth: 'Previous month',
  amount: 'Amount (PKR)', category: 'Category', source: 'Category / Source',
  description: 'Description', optional: 'optional', date: 'Date', day: 'Day',
  choose: 'Choose…', newCategory: 'New category', categoryName: 'Category name', add: 'Add',
  saveExpense: 'Save Expense', saveIncome: 'Save Income', saveChanges: 'Save changes', save: 'Save',
  saving: 'Saving…', savedExpense: 'Expense saved', savedIncome: 'Income saved', saved: 'Saved',
  deleted: 'Deleted', edit: 'Edit', delete: 'Delete', cancel: 'Cancel', close: 'Close',
  editTx: 'Edit record', confirmDeleteTitle: 'Delete this record?',
  confirmDelete: 'It will be removed permanently. This cannot be undone.',
  month: 'Month', allMonths: 'All months', type: 'Type', all: 'All', search: 'Search',
  searchHint: 'Description, category or amount', noRecords: 'No records yet.',
  noMatches: 'No records match these filters.', actions: 'Actions',
  budgetHint: 'A budget stays the same in following months until you change it. Leave empty for no budget.',
  setBudget: 'Set budget', warnReached: 'Budget limit reached', warnOver: 'Over budget',
  breakdown: 'Expenses by category', budgetVsActual: 'Budget compared with spending',
  change: 'Change', previousMonth: 'Previous month', nextMonth: 'Next month',
  exportPdf: 'Save as PDF / Print', exportCsv: 'Export CSV (Excel)',
  pdfHint: 'In the print window choose “Save as PDF”.',
  language: 'Language', changePin: 'Change family PIN', currentPin: 'Current PIN', newPin: 'New PIN (6 to 8 digits)',
  repeatPin: 'Repeat new PIN', pinChanged: 'PIN changed. Other phones and computers must enter the new PIN.',
  backup: 'Backup and export', backupHint: 'Download a copy of your records and keep it somewhere safe.',
  allCsv: 'All records (CSV)', fullBackup: 'Full backup (JSON)',
  oldRecords: 'Old records', about: 'About',
  aboutText: 'A private household account book for the family. Records are kept until you delete them yourself.',
  oldBanner: 'There are {n} old records, dated before {date}.',
  review: 'Review', oldExplain: 'Records dated before {date} are older than two months. Nothing is ever deleted automatically.',
  oldNote: 'Deleted records also disappear from old reports. Export them first.',
  noOld: 'There are no old records.', exportOld: 'Export old records', selectAll: 'Select all',
  deleteSelected: 'Delete selected ({n})', deleteAllOld: 'Delete all old records ({n})',
  confirmOld: 'Permanently delete {n} old records? This cannot be undone.',
  notExported: 'You have not exported them yet.', deletedCount: '{n} records deleted',
  report: 'Household report', preparedOn: 'Prepared on {date}',
  loading: 'Loading…', somethingWrong: 'Something went wrong. Please check your internet and try again.',
  retry: 'Try again', notFound: 'This page does not exist.', goHome: 'Go to Dashboard',
};

export type Strings = typeof en;

const ur: Strings = {
  appName: 'سیالوی ہاؤس', tagline: 'ہمارے گھر کا کھاتہ',
  dashboard: 'خلاصہ', addExpense: 'خرچ لکھیں', addIncome: 'آمدنی لکھیں', history: 'کھاتے کا ریکارڈ',
  budget: 'ماہانہ بجٹ', reports: 'رپورٹس', settings: 'ترتیبات', more: 'مزید', logout: 'بند کریں',
  pinTitle: 'گھر کا پن لکھیں', pin: 'پن', unlock: 'کھولیں', checking: 'جانچ ہو رہی ہے…', monthDetails: 'مہینے کی تفصیل اور چارٹ', filters: 'فلٹر', offline: 'انٹرنیٹ بند ہے۔ انٹرنیٹ آنے تک کچھ محفوظ نہیں ہو گا۔', addHome: 'فون پر ایپ کی طرح استعمال کرنے کے لیے براؤزر کے مینو سے “Add to Home screen” چنیں۔', gOverview: 'جائزہ', gEntries: 'اندراجات', gManage: 'انتظام', hDashboard: 'گھر کے پیسوں کا حال ایک نظر میں۔', hExpense: 'جو خرچ ہوا وہ لکھیں: رقم، قسم، پھر محفوظ کریں۔', hIncome: 'جو رقم آئی وہ لکھیں۔', hHistory: 'تمام اندراجات۔ یہاں تلاش، درستی یا حذف کریں۔', hBudget: 'ہر قسم کے لیے ماہانہ حد مقرر کریں۔', hReports: 'مہینوں کا موازنہ کریں اور کاپی ڈاؤن لوڈ کریں۔', hSettings: 'زبان، پن، بیک اپ اور پرانا ریکارڈ۔', sixMonths: 'پچھلے 6 مہینے', whereMoney: 'پیسہ کہاں خرچ ہوا', vsLast: 'پچھلے مہینے سے {n}', noLast: 'پچھلے مہینے کوئی اندراج نہیں', budgetUsed: 'استعمال شدہ بجٹ', leftOf: '{a} باقی', dailyAvg: 'روزانہ اوسط خرچ', biggest: 'سب سے بڑا خرچ', entries: 'اس مہینے کے اندراجات', monthSoFar: 'اس مہینے اب تک', latest: 'تازہ اندراجات', records: 'اندراجات', net: 'فرق', catBudgetLeft: 'اس قسم کے بجٹ میں {a} باقی ہیں۔', catBudgetOver: 'یہ قسم بجٹ سے {a} زیادہ ہو چکی ہے۔', feat1: 'چند سیکنڈ میں خرچ لکھیں', feat2: 'دیکھیں اس مہینے کتنا باقی ہے', feat3: 'انگریزی اور اردو', erase: 'مٹائیں',
  income: 'آمدنی', expense: 'خرچ', balance: 'باقی رقم',
  totalIncome: 'کل آمدنی', totalExpenses: 'کل خرچ',
  monthlyBudget: 'ماہانہ بجٹ', spent: 'خرچ ہوا', remaining: 'باقی', overBy: 'زیادہ خرچ',
  noBudget: 'بجٹ مقرر نہیں', recent: 'حالیہ اندراجات', viewAll: 'سب دیکھیں',
  comparison: 'آمدنی اور خرچ', thisMonth: 'منتخب مہینہ', lastMonth: 'پچھلا مہینہ',
  amount: 'رقم (روپے)', category: 'قسم', source: 'آمدنی کا ذریعہ',
  description: 'تفصیل', optional: 'ضروری نہیں', date: 'تاریخ', day: 'دن',
  choose: 'منتخب کریں…', newCategory: 'نئی قسم', categoryName: 'قسم کا نام', add: 'شامل کریں',
  saveExpense: 'خرچ محفوظ کریں', saveIncome: 'آمدنی محفوظ کریں', saveChanges: 'تبدیلیاں محفوظ کریں', save: 'محفوظ کریں',
  saving: 'محفوظ ہو رہا ہے…', savedExpense: 'خرچ محفوظ ہو گیا', savedIncome: 'آمدنی محفوظ ہو گئی', saved: 'محفوظ ہو گیا',
  deleted: 'حذف ہو گیا', edit: 'تبدیل کریں', delete: 'حذف کریں', cancel: 'منسوخ', close: 'بند کریں',
  editTx: 'اندراج تبدیل کریں', confirmDeleteTitle: 'کیا یہ اندراج حذف کریں؟',
  confirmDelete: 'یہ ہمیشہ کے لیے مٹ جائے گا اور واپس نہیں آئے گا۔',
  month: 'مہینہ', allMonths: 'تمام مہینے', type: 'نوعیت', all: 'سب', search: 'تلاش',
  searchHint: 'تفصیل، قسم یا رقم', noRecords: 'ابھی کوئی اندراج نہیں۔',
  noMatches: 'اس انتخاب کے مطابق کوئی اندراج نہیں۔', actions: 'عمل',
  budgetHint: 'مقرر کیا ہوا بجٹ اگلے مہینوں میں بھی وہی رہتا ہے جب تک آپ اسے تبدیل نہ کریں۔ بجٹ نہ رکھنا ہو تو خانہ خالی چھوڑ دیں۔',
  setBudget: 'بجٹ مقرر کریں', warnReached: 'بجٹ کی حد پوری ہو گئی', warnOver: 'بجٹ سے زیادہ خرچ',
  breakdown: 'قسم کے حساب سے خرچ', budgetVsActual: 'بجٹ اور اصل خرچ',
  change: 'فرق', previousMonth: 'پچھلا مہینہ', nextMonth: 'اگلا مہینہ',
  exportPdf: 'پی ڈی ایف محفوظ کریں / پرنٹ', exportCsv: 'ایکسل فائل (CSV) حاصل کریں',
  pdfHint: 'پرنٹ کی کھڑکی میں “Save as PDF” چنیں۔',
  language: 'زبان', changePin: 'گھر کا پن تبدیل کریں', currentPin: 'موجودہ پن', newPin: 'نیا پن (6 سے 8 ہندسے)',
  repeatPin: 'نیا پن دوبارہ لکھیں', pinChanged: 'پن تبدیل ہو گیا۔ دوسرے فون اور کمپیوٹر پر نیا پن لکھنا ہو گا۔',
  backup: 'بیک اپ اور ایکسپورٹ', backupHint: 'اپنے ریکارڈ کی ایک کاپی ڈاؤن لوڈ کر کے محفوظ جگہ رکھیں۔',
  allCsv: 'تمام اندراجات (CSV)', fullBackup: 'مکمل بیک اپ (JSON)',
  oldRecords: 'پرانا ریکارڈ', about: 'تعارف',
  aboutText: 'گھر والوں کے لیے حساب کتاب کی نجی کتاب۔ ریکارڈ اس وقت تک رہتا ہے جب تک آپ خود حذف نہ کریں۔',
  oldBanner: '{date} سے پہلے کے {n} پرانے اندراجات موجود ہیں۔',
  review: 'دیکھیں', oldExplain: '{date} سے پہلے کے اندراجات دو مہینے سے پرانے ہیں۔ کوئی چیز خود بخود حذف نہیں ہوتی۔',
  oldNote: 'حذف کیے گئے اندراجات پرانی رپورٹوں سے بھی نکل جائیں گے۔ پہلے ان کی فائل محفوظ کر لیں۔',
  noOld: 'کوئی پرانا ریکارڈ نہیں۔', exportOld: 'پرانا ریکارڈ ڈاؤن لوڈ کریں', selectAll: 'سب منتخب کریں',
  deleteSelected: 'منتخب اندراجات حذف کریں ({n})', deleteAllOld: 'تمام پرانے اندراجات حذف کریں ({n})',
  confirmOld: 'کیا {n} پرانے اندراجات ہمیشہ کے لیے حذف کریں؟ یہ واپس نہیں آئیں گے۔',
  notExported: 'آپ نے ابھی تک ان کی فائل محفوظ نہیں کی۔', deletedCount: '{n} اندراجات حذف ہو گئے',
  report: 'گھریلو حساب کی رپورٹ', preparedOn: 'تیاری کی تاریخ: {date}',
  loading: 'کھل رہا ہے…', somethingWrong: 'کوئی خرابی ہو گئی۔ انٹرنیٹ دیکھ کر دوبارہ کوشش کریں۔',
  retry: 'دوبارہ کوشش کریں', notFound: 'یہ صفحہ موجود نہیں۔', goHome: 'خلاصے پر جائیں',
};

export const strings: Record<Lang, Strings> = { en, ur };

const errors: Record<ErrorCode, [string, string]> = {
  amount: ['Enter an amount greater than zero, for example 1500.', 'صفر سے بڑی رقم لکھیں، مثلاً 1500۔'],
  category: ['Choose a category.', 'قسم منتخب کریں۔'],
  date: ['Choose a valid date.', 'درست تاریخ منتخب کریں۔'],
  description: ['Description is too long (200 letters at most).', 'تفصیل بہت لمبی ہے (زیادہ سے زیادہ 200 حروف)۔'],
  categoryName: ['Enter a name of up to 40 letters.', 'زیادہ سے زیادہ 40 حروف کا نام لکھیں۔'],
  categoryExists: ['This category already exists.', 'یہ قسم پہلے سے موجود ہے۔'],
  pinFormat: ['The new PIN must be 6 to 8 digits.', 'نیا پن 6 سے 8 ہندسوں کا ہونا چاہیے۔'],
  pinWrong: ['Wrong PIN. Please try again.', 'پن غلط ہے۔ دوبارہ کوشش کریں۔'],
  pinMismatch: ['The two new PINs do not match.', 'دونوں نئے پن ایک جیسے نہیں۔'],
  locked: ['Too many tries. Please wait 15 minutes to an hour.', 'بہت زیادہ کوششیں ہو گئیں۔ 15 منٹ سے ایک گھنٹہ انتظار کریں۔'],
  auth: ['Please enter the PIN again.', 'براہِ کرم دوبارہ پن لکھیں۔'],
  setup: ['The website is not set up completely. See the README file.', 'ویب سائٹ کی ترتیب مکمل نہیں۔ README فائل دیکھیں۔'],
  server: ['Could not save. Check your internet and try again.', 'محفوظ نہیں ہو سکا۔ انٹرنیٹ دیکھ کر دوبارہ کوشش کریں۔'],
};

export const errorText = (code: ErrorCode, lang: Lang) => errors[code][lang === 'ur' ? 1 : 0];

export const categoryName = (c: Category | undefined, lang: Lang) =>
  c ? (lang === 'ur' ? c.name_ur : c.name_en) : '—';

export const fill = (text: string, values: Record<string, string | number>) =>
  text.replace(/\{(\w+)\}/g, (_, key) => String(values[key] ?? ''));
