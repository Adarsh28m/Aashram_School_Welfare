package com.ashram.mazishala.controller;

import com.ashram.mazishala.model.*;
import com.ashram.mazishala.repository.*;
import com.ashram.mazishala.security.UserPrincipal;
import com.lowagie.text.Font;
import com.lowagie.text.*;
import com.lowagie.text.pdf.PdfPCell;
import com.lowagie.text.pdf.PdfPTable;
import com.lowagie.text.pdf.PdfWriter;
import jakarta.servlet.http.HttpServletResponse;
import org.apache.poi.ss.usermodel.Cell;
import org.apache.poi.ss.usermodel.Row;
import org.apache.poi.ss.usermodel.Sheet;
import org.apache.poi.ss.usermodel.Workbook;
import org.apache.poi.xssf.usermodel.XSSFWorkbook;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import java.awt.*;
import java.io.IOException;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.List;

@RestController
@RequestMapping("/api/reports")
public class ReportController {

    private final StudentRepository studentRepository;
    private final AttendanceRepository attendanceRepository;
    private final HealthRecordRepository healthRecordRepository;
    private final WelfareItemRepository welfareItemRepository;
    private final InventoryRepository inventoryRepository;

    public ReportController(StudentRepository studentRepository,
                            AttendanceRepository attendanceRepository,
                            HealthRecordRepository healthRecordRepository,
                            WelfareItemRepository welfareItemRepository,
                            InventoryRepository inventoryRepository) {
        this.studentRepository = studentRepository;
        this.attendanceRepository = attendanceRepository;
        this.healthRecordRepository = healthRecordRepository;
        this.welfareItemRepository = welfareItemRepository;
        this.inventoryRepository = inventoryRepository;
    }

    // Helper: Verify and get School ID from context
    private String getSchoolId() {
        UserPrincipal principal = (UserPrincipal) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        return principal.getSchoolId();
    }

    // ==========================================
    // EXCEL EXPORTS (Apache POI)
    // ==========================================

    @GetMapping("/attendance/excel")
    public void exportAttendanceExcel(HttpServletResponse response) throws IOException {
        String schoolId = getSchoolId();
        List<Attendance> data = attendanceRepository.findAllByStudentSchoolIdAndDate(schoolId, LocalDate.now());
        
        response.setContentType("application/octet-stream");
        response.setHeader("Content-Disposition", "attachment; filename=attendance_report_" + LocalDate.now() + ".xlsx");

        try (Workbook workbook = new XSSFWorkbook()) {
            Sheet sheet = workbook.createSheet("Attendance");
            
            // Header Row
            Row header = sheet.createRow(0);
            String[] headers = {"Student ID", "Name", "Class", "Date", "Status", "Remarks"};
            for (int i = 0; i < headers.length; i++) {
                Cell cell = header.createCell(i);
                cell.setCellValue(headers[i]);
            }

            // Data Rows
            int rowIdx = 1;
            for (Attendance att : data) {
                Row row = sheet.createRow(rowIdx++);
                row.createCell(0).setCellValue(att.getStudent().getStudentUniqueId());
                row.createCell(1).setCellValue(att.getStudent().getFirstName() + " " + att.getStudent().getLastName());
                row.createCell(2).setCellValue(att.getStudent().getGradeLevel());
                row.createCell(3).setCellValue(att.getDate().toString());
                row.createCell(4).setCellValue(att.getStatus());
                row.createCell(5).setCellValue(att.getRemarks() != null ? att.getRemarks() : "");
            }
            
            workbook.write(response.getOutputStream());
        }
    }

    @GetMapping("/inventory/excel")
    public void exportInventoryExcel(HttpServletResponse response) throws IOException {
        String schoolId = getSchoolId();
        List<Inventory> data = inventoryRepository.findAllBySchoolId(schoolId);

        response.setContentType("application/octet-stream");
        response.setHeader("Content-Disposition", "attachment; filename=inventory_report_" + LocalDate.now() + ".xlsx");

        try (Workbook workbook = new XSSFWorkbook()) {
            Sheet sheet = workbook.createSheet("Inventory");
            
            Row header = sheet.createRow(0);
            String[] headers = {"Item Name", "Category", "Total Stock", "Available Stock", "Unit", "Alert Threshold", "Status"};
            for (int i = 0; i < headers.length; i++) {
                Cell cell = header.createCell(i);
                cell.setCellValue(headers[i]);
            }

            int rowIdx = 1;
            for (Inventory item : data) {
                Row row = sheet.createRow(rowIdx++);
                row.createCell(0).setCellValue(item.getItemName());
                row.createCell(1).setCellValue(item.getCategory());
                row.createCell(2).setCellValue(item.getQuantityTotal());
                row.createCell(3).setCellValue(item.getQuantityAvailable());
                row.createCell(4).setCellValue(item.getUnit());
                row.createCell(5).setCellValue(item.getLowStockThreshold());
                
                String status = (item.getQuantityAvailable() <= item.getLowStockThreshold()) ? "LOW STOCK" : "OK";
                row.createCell(6).setCellValue(status);
            }
            
            workbook.write(response.getOutputStream());
        }
    }

    @GetMapping("/welfare/excel")
    public void exportWelfareExcel(HttpServletResponse response) throws IOException {
        String schoolId = getSchoolId();
        List<WelfareItem> data = welfareItemRepository.findAllByStudentSchoolId(schoolId);

        response.setContentType("application/octet-stream");
        response.setHeader("Content-Disposition", "attachment; filename=welfare_distribution_" + LocalDate.now() + ".xlsx");

        try (Workbook workbook = new XSSFWorkbook()) {
            Sheet sheet = workbook.createSheet("Welfare Schemes");

            Row header = sheet.createRow(0);
            String[] headers = {"Student ID", "Student Name", "Class", "Scheme/Item", "Status", "Amount", "Academic Year", "Date Distributed"};
            for (int i = 0; i < headers.length; i++) {
                Cell cell = header.createCell(i);
                cell.setCellValue(headers[i]);
            }

            int rowIdx = 1;
            for (WelfareItem item : data) {
                Row row = sheet.createRow(rowIdx++);
                row.createCell(0).setCellValue(item.getStudent().getStudentUniqueId());
                row.createCell(1).setCellValue(item.getStudent().getFirstName() + " " + item.getStudent().getLastName());
                row.createCell(2).setCellValue(item.getStudent().getGradeLevel());
                row.createCell(3).setCellValue(item.getItemType());
                row.createCell(4).setCellValue(item.getStatus());
                row.createCell(5).setCellValue(item.getBenefitAmount() != null ? item.getBenefitAmount() : 0.0);
                row.createCell(6).setCellValue(item.getAcademicYear());
                row.createCell(7).setCellValue(item.getDistributionDate() != null ? item.getDistributionDate().toString() : "N/A");
            }

            workbook.write(response.getOutputStream());
        }
    }

    @GetMapping("/health/excel")
    public void exportHealthExcel(HttpServletResponse response) throws IOException {
        String schoolId = getSchoolId();
        List<HealthRecord> data = healthRecordRepository.findAllByStudentSchoolIdOrderByCheckupDateDesc(schoolId);

        response.setContentType("application/octet-stream");
        response.setHeader("Content-Disposition", "attachment; filename=health_report_" + LocalDate.now() + ".xlsx");

        try (Workbook workbook = new XSSFWorkbook()) {
            Sheet sheet = workbook.createSheet("Medical Records");

            Row header = sheet.createRow(0);
            String[] headers = {"Student ID", "Student Name", "Checkup Date", "Height (cm)", "Weight (kg)", "Hemoglobin (g/dL)", "Blood Pressure", "Remarks"};
            for (int i = 0; i < headers.length; i++) {
                Cell cell = header.createCell(i);
                cell.setCellValue(headers[i]);
            }

            int rowIdx = 1;
            for (HealthRecord rec : data) {
                Row row = sheet.createRow(rowIdx++);
                row.createCell(0).setCellValue(rec.getStudent().getStudentUniqueId());
                row.createCell(1).setCellValue(rec.getStudent().getFirstName() + " " + rec.getStudent().getLastName());
                row.createCell(2).setCellValue(rec.getCheckupDate().toString());
                row.createCell(3).setCellValue(rec.getHeight() != null ? rec.getHeight() : 0.0);
                row.createCell(4).setCellValue(rec.getWeight() != null ? rec.getWeight() : 0.0);
                row.createCell(5).setCellValue(rec.getHemoglobin() != null ? rec.getHemoglobin() : 0.0);
                row.createCell(6).setCellValue(rec.getBloodPressure() != null ? rec.getBloodPressure() : "");
                row.createCell(7).setCellValue(rec.getRemarks() != null ? rec.getRemarks() : "");
            }

            workbook.write(response.getOutputStream());
        }
    }

    @GetMapping("/hostel/excel")
    public void exportHostelExcel(HttpServletResponse response) throws IOException {
        String schoolId = getSchoolId();
        List<Student> data = studentRepository.findAllBySchoolIdAndRoomNumberIsNotNull(schoolId);

        response.setContentType("application/octet-stream");
        response.setHeader("Content-Disposition", "attachment; filename=hostel_occupancy_" + LocalDate.now() + ".xlsx");

        try (Workbook workbook = new XSSFWorkbook()) {
            Sheet sheet = workbook.createSheet("Hostel Occupancy");

            Row header = sheet.createRow(0);
            String[] headers = {"Student ID", "Student Name", "Class", "Building/Wing", "Room Number", "Guardian Phone"};
            for (int i = 0; i < headers.length; i++) {
                Cell cell = header.createCell(i);
                cell.setCellValue(headers[i]);
            }

            int rowIdx = 1;
            for (Student stud : data) {
                Row row = sheet.createRow(rowIdx++);
                row.createCell(0).setCellValue(stud.getStudentUniqueId());
                row.createCell(1).setCellValue(stud.getFirstName() + " " + stud.getLastName());
                row.createCell(2).setCellValue(stud.getGradeLevel());
                row.createCell(3).setCellValue(stud.getHostelBuilding() != null ? stud.getHostelBuilding() : "Unallocated");
                row.createCell(4).setCellValue(stud.getRoomNumber() != null ? stud.getRoomNumber() : "Unallocated");
                row.createCell(5).setCellValue(stud.getGuardianPhone() != null ? stud.getGuardianPhone() : "");
            }

            workbook.write(response.getOutputStream());
        }
    }

    // ==========================================
    // PDF EXPORTS (OpenPDF)
    // ==========================================

    @GetMapping("/attendance/pdf")
    public void exportAttendancePdf(HttpServletResponse response) throws IOException {
        String schoolId = getSchoolId();
        List<Attendance> data = attendanceRepository.findAllByStudentSchoolIdAndDate(schoolId, LocalDate.now());

        response.setContentType("application/pdf");
        response.setHeader("Content-Disposition", "inline; filename=attendance_" + LocalDate.now() + ".pdf");

        Document document = new Document(PageSize.A4);
        PdfWriter.getInstance(document, response.getOutputStream());

        document.open();
        
        Font titleFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 18, Color.DARK_GRAY);
        Paragraph title = new Paragraph("Mazi Shala - Daily Attendance Report", titleFont);
        title.setAlignment(Element.ALIGN_CENTER);
        document.add(title);
        
        document.add(new Paragraph("Date: " + LocalDate.now().format(DateTimeFormatter.ofPattern("dd/MM/yyyy"))));
        document.add(new Paragraph(" ")); // Spacer

        PdfPTable table = new PdfPTable(5);
        table.setWidthPercentage(100);
        table.setWidths(new float[]{1.5f, 3f, 1.5f, 1.5f, 2.5f});

        String[] headers = {"Student ID", "Student Name", "Class", "Status", "Remarks"};
        Font headFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 11, Color.WHITE);
        for (String head : headers) {
            PdfPCell cell = new PdfPCell(new Phrase(head, headFont));
            cell.setBackgroundColor(new Color(30, 41, 59)); // Slate-800
            cell.setPadding(6);
            table.addCell(cell);
        }

        for (Attendance att : data) {
            table.addCell(att.getStudent().getStudentUniqueId());
            table.addCell(att.getStudent().getFirstName() + " " + att.getStudent().getLastName());
            table.addCell(att.getStudent().getGradeLevel());
            table.addCell(att.getStatus());
            table.addCell(att.getRemarks() != null ? att.getRemarks() : "");
        }

        document.add(table);
        document.close();
    }

    @GetMapping("/inventory/pdf")
    public void exportInventoryPdf(HttpServletResponse response) throws IOException {
        String schoolId = getSchoolId();
        List<Inventory> data = inventoryRepository.findAllBySchoolId(schoolId);

        response.setContentType("application/pdf");
        response.setHeader("Content-Disposition", "inline; filename=inventory_" + LocalDate.now() + ".pdf");

        Document document = new Document(PageSize.A4);
        PdfWriter.getInstance(document, response.getOutputStream());

        document.open();
        Font titleFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 18, Color.DARK_GRAY);
        Paragraph title = new Paragraph("Mazi Shala - School Inventory Audit", titleFont);
        title.setAlignment(Element.ALIGN_CENTER);
        document.add(title);

        document.add(new Paragraph("Generated: " + LocalDate.now().toString()));
        document.add(new Paragraph(" "));

        PdfPTable table = new PdfPTable(6);
        table.setWidthPercentage(100);
        table.setWidths(new float[]{3f, 2f, 1.5f, 1.5f, 1.5f, 1.5f});

        String[] headers = {"Item Name", "Category", "Total Stock", "Available", "Unit", "Status"};
        Font headFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 11, Color.WHITE);
        for (String head : headers) {
            PdfPCell cell = new PdfPCell(new Phrase(head, headFont));
            cell.setBackgroundColor(new Color(30, 41, 59));
            cell.setPadding(6);
            table.addCell(cell);
        }

        for (Inventory item : data) {
            table.addCell(item.getItemName());
            table.addCell(item.getCategory());
            table.addCell(String.valueOf(item.getQuantityTotal()));
            table.addCell(String.valueOf(item.getQuantityAvailable()));
            table.addCell(item.getUnit());
            
            String status = (item.getQuantityAvailable() <= item.getLowStockThreshold()) ? "LOW STOCK" : "OK";
            table.addCell(status);
        }

        document.add(table);
        document.close();
    }
    
    @GetMapping("/welfare/pdf")
    public void exportWelfarePdf(HttpServletResponse response) throws IOException {
        String schoolId = getSchoolId();
        List<WelfareItem> items = welfareItemRepository.findAllByStudentSchoolId(schoolId);

        response.setContentType("application/pdf");
        response.setHeader("Content-Disposition", "inline; filename=welfare_" + LocalDate.now() + ".pdf");

        Document document = new Document(PageSize.A4);
        PdfWriter.getInstance(document, response.getOutputStream());

        document.open();
        Font titleFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 18, Color.DARK_GRAY);
        Paragraph title = new Paragraph("Mazi Shala - Welfare Scheme Distribution List", titleFont);
        title.setAlignment(Element.ALIGN_CENTER);
        document.add(title);

        document.add(new Paragraph("Generated: " + LocalDate.now().toString()));
        document.add(new Paragraph(" "));

        PdfPTable table = new PdfPTable(6);
        table.setWidthPercentage(100);
        table.setWidths(new float[]{2f, 3f, 1.5f, 2f, 2f, 1.5f});

        String[] headers = {"Student ID", "Student Name", "Class", "Scheme/Item", "Status", "Date"};
        Font headFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 11, Color.WHITE);
        for (String head : headers) {
            PdfPCell cell = new PdfPCell(new Phrase(head, headFont));
            cell.setBackgroundColor(new Color(30, 41, 59));
            cell.setPadding(6);
            table.addCell(cell);
        }

        for (WelfareItem item : items) {
            table.addCell(item.getStudent().getStudentUniqueId());
            table.addCell(item.getStudent().getFirstName() + " " + item.getStudent().getLastName());
            table.addCell(item.getStudent().getGradeLevel());
            table.addCell(item.getItemType());
            table.addCell(item.getStatus());
            table.addCell(item.getDistributionDate() != null ? item.getDistributionDate().toString() : "N/A");
        }

        document.add(table);
        document.close();
    }
}
