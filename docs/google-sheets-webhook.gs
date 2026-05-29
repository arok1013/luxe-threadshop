const SHEET_NAMES = {
  sync_order: 'ORDERS',
  sync_user: 'User',
  sync_product: 'PRODUCTS',
};

const USER_HEADERS = [
  'id',
  'name',
  'email',
  'email_verified_at',
  'created_at',
  'updated_at',
  'event',
];

const PRODUCT_HEADERS = [
  'id',
  'name',
  'slug',
  'category',
  'price',
  'original_price',
  'badge',
  'image',
  'images',
  'colors',
  'sizes',
  'stock',
  'sku',
  'weight',
  'description',
  'is_featured',
  'is_active',
  'created_at',
  'updated_at',
  'event',
];

function doPost(e) {
  const payload = JSON.parse(e.postData.contents || '{}');

  if (payload.action === 'sync_user') {
    syncUser(payload);
    return jsonResponse({ success: true });
  }

  if (payload.action === 'sync_product') {
    syncProduct(payload);
    return jsonResponse({ success: true });
  }

  if (payload.action === 'sync_order') {
    syncOrder(payload);
    return jsonResponse({ success: true });
  }

  return jsonResponse({ success: false, message: 'Unknown action' });
}

function syncProduct(payload) {
  const sheet = getSheet(SHEET_NAMES.sync_product, PRODUCT_HEADERS);
  const id = String(payload.id || '');
  const rows = sheet.getDataRange().getValues();
  const row = PRODUCT_HEADERS.map((key) => payload[key] || '');

  for (let index = 1; index < rows.length; index++) {
    if (String(rows[index][0]) === id) {
      if (payload.event === 'deleted') {
        sheet.deleteRow(index + 1);
      } else {
        sheet.getRange(index + 1, 1, 1, row.length).setValues([row]);
      }
      return;
    }
  }

  if (payload.event !== 'deleted') {
    sheet.appendRow(row);
  }
}

function syncUser(payload) {
  const sheet = getSheet(SHEET_NAMES.sync_user, USER_HEADERS);
  const id = String(payload.id || '');
  const rows = sheet.getDataRange().getValues();
  const row = [
    payload.id || '',
    payload.name || '',
    payload.email || '',
    payload.email_verified_at || '',
    payload.created_at || '',
    payload.updated_at || '',
    payload.event || '',
  ];

  for (let index = 1; index < rows.length; index++) {
    if (String(rows[index][0]) === id) {
      if (payload.event === 'deleted') {
        sheet.deleteRow(index + 1);
      } else {
        sheet.getRange(index + 1, 1, 1, row.length).setValues([row]);
      }
      return;
    }
  }

  if (payload.event !== 'deleted') {
    sheet.appendRow(row);
  }
}

function syncOrder(payload) {
  const headers = [
    'order_id',
    'order_number',
    'customer_name',
    'customer_phone',
    'customer_email',
    'shipping_address',
    'items',
    'shipping_notes',
    'subtotal',
    'shipping_cost',
    'discount_amount',
    'total_amount',
    'status',
    'payment_method',
    'created_at',
  ];
  const sheet = getSheet(SHEET_NAMES.sync_order, headers);
  sheet.appendRow(headers.map((key) => payload[key] || ''));
}

function getSheet(name, headers) {
  const spreadsheet = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = spreadsheet.getSheetByName(name) || spreadsheet.insertSheet(name);

  if (sheet.getLastRow() === 0) {
    sheet.appendRow(headers);
  }

  return sheet;
}

function jsonResponse(data) {
  return ContentService
    .createTextOutput(JSON.stringify(data))
    .setMimeType(ContentService.MimeType.JSON);
}
