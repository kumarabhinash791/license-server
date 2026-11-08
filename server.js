const express = require('express');
const xlsx = require('xlsx');
const cors = require('cors');
const app = express();

app.use(express.json());
app.use(cors());

// Excel file ka naam jo aap upload karenge
const EXCEL_FILE = './licenses.xlsx';

function checkKeyInExcel(inputKey) {
  try {
    const workbook = xlsx.readFile(EXCEL_FILE);
    const sheetName = workbook.SheetNames[0];
    const data = xlsx.utils.sheet_to_json(workbook.Sheets[sheetName]);
    
    // Check karein ki key match ho Rahi hai AUR uska status strictly 'Active' hai
    const found = data.find(row => 
      row.license_key && 
      String(row.license_key).trim() === String(inputKey).trim() &&
      row.status && 
      String(row.status).trim().toLowerCase() === 'active'
    );
    
    return !!found;
  } catch (err) {
    console.error('Excel read error:', err);
    return false;
  }
}

app.post('/api/verify', (req, res) => {
  const { key } = req.body;
  if (!key) {
    return res.json({ ok: false, reason: 'Key is required' });
  }

  const isValid = checkKeyInExcel(key);
  if (isValid) {
    return res.json({ ok: true, message: 'License verified successfully' });
  } else {
    return res.json({ ok: false, reason: 'Invalid or expired license key' });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});