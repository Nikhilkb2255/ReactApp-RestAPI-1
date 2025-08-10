const ExcelJS = require('exceljs');

async function generateExcel(student, marks) {
    const workbook = new ExcelJS.Workbook();
    const sheet = workbook.addWorksheet("Marks");

    sheet.columns = [
        { header: 'Subject', key: 'subject', width: 20 },
        { header: 'Marks', key: 'marks', width: 10 },
    ];

    sheet.addRow([]);
    sheet.addRow([`Name: ${student.name}`]);
    sheet.addRow([`Roll No: ${student.rollNumber}`]);
    sheet.addRow([]);
    sheet.addRow(['Subject', 'Marks']);

    for (const [subject, mark] of Object.entries(marks)) {
        sheet.addRow([subject, mark]);
    }

    const buffer = await workbook.xlsx.writeBuffer();
    return buffer;
}

module.exports = generateExcel;
