package com.ashram.mazishala.config;

import com.ashram.mazishala.model.*;
import com.ashram.mazishala.repository.*;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.Arrays;

@Component
public class DataInitializer implements CommandLineRunner {

    private final SchoolRepository schoolRepository;
    private final UserRepository userRepository;
    private final StudentRepository studentRepository;
    private final AttendanceRepository attendanceRepository;
    private final HealthRecordRepository healthRecordRepository;
    private final HealthAlertRepository healthAlertRepository;
    private final MealRecordRepository mealRecordRepository;
    private final WelfareItemRepository welfareItemRepository;
    private final InventoryRepository inventoryRepository;
    private final NoticeRepository noticeRepository;
    private final LeaveRepository leaveRepository;
    private final PasswordEncoder passwordEncoder;

    public DataInitializer(SchoolRepository schoolRepository,
                           UserRepository userRepository,
                           StudentRepository studentRepository,
                           AttendanceRepository attendanceRepository,
                           HealthRecordRepository healthRecordRepository,
                           HealthAlertRepository healthAlertRepository,
                           MealRecordRepository mealRecordRepository,
                           WelfareItemRepository welfareItemRepository,
                           InventoryRepository inventoryRepository,
                           NoticeRepository noticeRepository,
                           LeaveRepository leaveRepository,
                           PasswordEncoder passwordEncoder) {
        this.schoolRepository = schoolRepository;
        this.userRepository = userRepository;
        this.studentRepository = studentRepository;
        this.attendanceRepository = attendanceRepository;
        this.healthRecordRepository = healthRecordRepository;
        this.healthAlertRepository = healthAlertRepository;
        this.mealRecordRepository = mealRecordRepository;
        this.welfareItemRepository = welfareItemRepository;
        this.inventoryRepository = inventoryRepository;
        this.noticeRepository = noticeRepository;
        this.leaveRepository = leaveRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(String... args) throws Exception {
        if (schoolRepository.count() > 0) {
            // Already seeded
            return;
        }

        // 1. Seed School
        School school = School.builder()
                .id("ASHRAM-PUNE")
                .name("Govt Ashram School, Pune")
                .address("Ghodegaon, Ambegaon, Pune, Maharashtra - 412408")
                .contactNumber("020-27654321")
                .build();
        school = schoolRepository.save(school);

        // 2. Seed Users (Password for all: password123)
        String hashedPw = passwordEncoder.encode("password123");
        
        User admin = User.builder()
                .school(school)
                .username("principal")
                .password(hashedPw)
                .fullName("Shri. Ramesh S. Rao")
                .email("principal.pune@ashram.gov.in")
                .phoneNumber("9876543210")
                .role(Role.ADMIN)
                .approved(true)
                .build();
        admin = userRepository.save(admin);

        User teacher = User.builder()
                .school(school)
                .username("teacher")
                .password(hashedPw)
                .fullName("Smt. Sunita Deshmukh")
                .email("sunita.teacher@ashram.gov.in")
                .phoneNumber("9876543211")
                .role(Role.TEACHER)
                .approved(true)
                .build();
        teacher = userRepository.save(teacher);

        User warden = User.builder()
                .school(school)
                .username("warden")
                .password(hashedPw)
                .fullName("Shri. Vikas R. Patil")
                .email("vikas.warden@ashram.gov.in")
                .phoneNumber("9876543212")
                .role(Role.WARDEN)
                .approved(true)
                .build();
        warden = userRepository.save(warden);

        User parent = User.builder()
                .school(school)
                .username("parent")
                .password(hashedPw)
                .fullName("Shri. Tukaram Shinde")
                .email("tukaram.shinde@ruralmail.com")
                .phoneNumber("9876543213")
                .role(Role.PARENT)
                .approved(true)
                .build();
        parent = userRepository.save(parent);

        // 3. Seed Students
        Student student1 = Student.builder()
                .school(school)
                .studentUniqueId("GR-101")
                .firstName("Aarav")
                .lastName("Shinde")
                .dateOfBirth(LocalDate.of(2015, 5, 12))
                .gender("Boy")
                .gradeLevel("5th Standard")
                .hostelBuilding("Boys Hostel A")
                .roomNumber("102")
                .bloodGroup("O+")
                .guardianName("Tukaram Shinde")
                .guardianPhone("9876543213")
                .guardianRelation("Father")
                .parent(parent) // Link to registered parent
                .mentor(teacher) // Link to assigned mentor
                .build();
        student1 = studentRepository.save(student1);

        Student student2 = Student.builder()
                .school(school)
                .studentUniqueId("GR-102")
                .firstName("Ananya")
                .lastName("Jadhav")
                .dateOfBirth(LocalDate.of(2014, 8, 22))
                .gender("Girl")
                .gradeLevel("6th Standard")
                .hostelBuilding("Girls Hostel B")
                .roomNumber("204")
                .bloodGroup("A+")
                .guardianName("Sanjay Jadhav")
                .guardianPhone("9876543214")
                .guardianRelation("Father")
                .mentor(teacher)
                .build();
        student2 = studentRepository.save(student2);

        Student student3 = Student.builder()
                .school(school)
                .studentUniqueId("GR-103")
                .firstName("Rahul")
                .lastName("Valvi")
                .dateOfBirth(LocalDate.of(2015, 3, 10))
                .gender("Boy")
                .gradeLevel("5th Standard")
                .hostelBuilding("Boys Hostel A")
                .roomNumber("102")
                .bloodGroup("B+")
                .guardianName("Devidas Valvi")
                .guardianPhone("9876543215")
                .guardianRelation("Father")
                .mentor(teacher)
                .build();
        student3 = studentRepository.save(student3);

        // 4. Seed Attendance Logs
        LocalDate today = LocalDate.now();
        LocalDate yesterday = today.minusDays(1);
        
        attendanceRepository.save(Attendance.builder().student(student1).date(yesterday).status("PRESENT").markedBy(teacher).build());
        attendanceRepository.save(Attendance.builder().student(student1).date(today).status("PRESENT").markedBy(teacher).build());

        attendanceRepository.save(Attendance.builder().student(student2).date(yesterday).status("PRESENT").markedBy(teacher).build());
        attendanceRepository.save(Attendance.builder().student(student2).date(today).status("PRESENT").markedBy(teacher).build());

        // Repeated absence to trigger Risk Alert
        attendanceRepository.save(Attendance.builder().student(student3).date(yesterday).status("ABSENT").remarks("Unwell").markedBy(teacher).build());
        attendanceRepository.save(Attendance.builder().student(student3).date(today).status("ABSENT").remarks("Still Unwell").markedBy(teacher).build());

        // 5. Seed Health Records
        healthRecordRepository.save(HealthRecord.builder()
                .student(student1)
                .checkupDate(yesterday)
                .height(132.5)
                .weight(28.2)
                .hemoglobin(10.5) // Mild anemia
                .bloodPressure("110/70")
                .temperature(37.1)
                .allergies("None")
                .recordedBy(teacher)
                .remarks("Normal, advised leafy vegetables")
                .build());

        healthRecordRepository.save(HealthRecord.builder()
                .student(student3)
                .checkupDate(yesterday)
                .height(130.0)
                .weight(25.5)
                .hemoglobin(8.2) // Critical anemia!
                .bloodPressure("105/65")
                .temperature(39.2) // High fever!
                .allergies("Dust")
                .recordedBy(teacher)
                .remarks("High body temperature, severe lethargy")
                .build());

        // 6. Seed Health Alert
        healthAlertRepository.save(HealthAlert.builder()
                .student(student3)
                .school(school)
                .severity("EMERGENCY")
                .description("Student Rahul Valvi has persistent 102.5F fever and critically low hemoglobin (8.2 g/dL). Transferred to Ghodegaon PHC for blood test.")
                .status("OPEN")
                .build());

        // 7. Seed Meal Records
        mealRecordRepository.save(MealRecord.builder()
                .school(school)
                .date(today)
                .mealType("BREAKFAST")
                .menu("Sprouted Matki Usal, Milk")
                .calories(350.0)
                .protein(12.5)
                .studentsServed(120)
                .recordedBy(warden)
                .build());

        mealRecordRepository.save(MealRecord.builder()
                .school(school)
                .date(today)
                .mealType("LUNCH")
                .menu("Rice, Tur Dal, Chawli Sabji, Roti")
                .calories(650.0)
                .protein(22.0)
                .studentsServed(118)
                .recordedBy(warden)
                .build());

        // 8. Seed Welfare Distribution
        welfareItemRepository.save(WelfareItem.builder()
                .student(student1)
                .itemType("SCHOLARSHIP")
                .status("PENDING")
                .benefitAmount(2500.0)
                .academicYear("2026-27")
                .build());

        welfareItemRepository.save(WelfareItem.builder()
                .student(student1)
                .itemType("TEXTBOOK")
                .status("DISTRIBUTED")
                .academicYear("2026-27")
                .distributionDate(yesterday)
                .actionBy(teacher)
                .build());

        welfareItemRepository.save(WelfareItem.builder()
                .student(student2)
                .itemType("UNIFORM")
                .status("DISTRIBUTED")
                .academicYear("2026-27")
                .distributionDate(yesterday)
                .actionBy(teacher)
                .build());

        // 9. Seed Inventory Stock
        inventoryRepository.save(Inventory.builder()
                .school(school)
                .itemName("Cotton Bed Linens")
                .category("BEDS")
                .quantityTotal(150.0)
                .quantityAvailable(110.0)
                .unit("pcs")
                .lowStockThreshold(20.0)
                .build());

        // Low stock warning trigger
        inventoryRepository.save(Inventory.builder()
                .school(school)
                .itemName("Washing Soap Bars")
                .category("OTHER")
                .quantityTotal(200.0)
                .quantityAvailable(15.0)
                .unit("pcs")
                .lowStockThreshold(30.0)
                .build());

        // 10. Seed Notices
        noticeRepository.save(Notice.builder()
                .school(school)
                .title("Government Annual Health Checkup Camp")
                .content("A medical team from Pune Civil Hospital will visit our Ashram School for complete checkups on June 2nd. All wardens to ensure full presence.")
                .audience("ALL")
                .emergency(true)
                .author(admin)
                .build());

        noticeRepository.save(Notice.builder()
                .school(school)
                .title("Hostel Evening Study Hours Shift")
                .content("Warden notice: Evening self-study hours will now start at 7:00 PM instead of 7:30 PM due to change in season.")
                .audience("WARDENS")
                .emergency(false)
                .author(warden)
                .build());

        // 11. Seed Student Leaves
        leaveRepository.save(Leave.builder()
                .student(student2)
                .startDate(today.plusDays(2))
                .endDate(today.plusDays(5))
                .reason("Harvesting festival in village, going home with father.")
                .status("PENDING")
                .build());

        System.out.println(">>> Demo data seeded successfully for Govt Ashram School, Pune!");
    }
}
