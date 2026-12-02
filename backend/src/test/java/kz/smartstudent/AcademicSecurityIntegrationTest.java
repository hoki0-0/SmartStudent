package kz.smartstudent;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockHttpSession;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import static org.hamcrest.Matchers.*;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest(properties = {
    "spring.datasource.url=jdbc:h2:mem:smartstudent_test;MODE=PostgreSQL;DATABASE_TO_LOWER=TRUE;DB_CLOSE_DELAY=-1",
    "app.storage.upload-dir=${java.io.tmpdir}/smartstudent-test-uploads"
})
@AutoConfigureMockMvc
@ActiveProfiles("dev")
class AcademicSecurityIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    private MockHttpSession loginAs(String email, String password) throws Exception {
        MvcResult result = mockMvc.perform(post("/api/auth/login")
                .with(csrf())
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"email\":\"" + email + "\",\"password\":\"" + password + "\"}"))
            .andExpect(status().isOk())
            .andReturn();
        return (MockHttpSession) result.getRequest().getSession(false);
    }

    @Test
    void studentSubmissionDoesNotAffectGroupMateAndEnforcesFileOwnership() throws Exception {
        // Alikhan already submitted assignment 1 in DataSeeder; Nurbi (same group 2ПО-225) MUST still see NOT_SUBMITTED!
        MockHttpSession nurbiSession = loginAs("nurbi@arqa.edu.kz", "Student123!");

        mockMvc.perform(get("/api/assignments").session(nurbiSession))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$[0].myStatus", is("NOT_SUBMITTED")));

        // Spoofed executable disguised as .pdf must be rejected
        MockMultipartFile fakePdf = new MockMultipartFile("file", "malware.pdf", "application/pdf", "MZ_FAKE_EXE".getBytes());
        mockMvc.perform(multipart("/api/assignments/1/submissions")
                .file(fakePdf)
                .with(csrf())
                .session(nurbiSession))
            .andExpect(status().isBadRequest());

        // Real PDF magic bytes succeed
        MockMultipartFile realPdf = new MockMultipartFile("file", "../lab4_report.pdf", "application/octet-stream", "%PDF-1.4\n%test\n".getBytes());
        MvcResult submitRes = mockMvc.perform(multipart("/api/assignments/1/submissions")
                .file(realPdf)
                .with(csrf())
                .session(nurbiSession))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.attemptNumber", is(1)))
            .andExpect(jsonPath("$.detectedMimeType", is("application/pdf")))
            .andReturn();

        String body = submitRes.getResponse().getContentAsString();
        String subId = body.replaceFirst(".*?\"id\":(\\d+).*", "$1");

        // Another student (Alikhan) MUST NOT be able to download Nurbi's submission file
        MockHttpSession alikhanSession = loginAs("alikhan@arqa.edu.kz", "Student123!");
        mockMvc.perform(get("/api/submissions/" + subId + "/file").session(alikhanSession))
            .andExpect(status().isForbidden());

        // Assigned teacher (Daniyar) CAN download Nurbi's submission file
        MockHttpSession daniyarSession = loginAs("teacher@arqa.edu.kz", "Teacher123!");
        mockMvc.perform(get("/api/submissions/" + subId + "/file").session(daniyarSession))
            .andExpect(status().isOk())
            .andExpect(header().string("X-Content-Type-Options", "nosniff"));

        // Unassigned teacher (Aisulu, Math teacher) MUST NOT be able to access Daniyar's Python offering journal
        MockHttpSession aisuluSession = loginAs("omarova@arqa.edu.kz", "Teacher123!");
        mockMvc.perform(get("/api/teacher/offerings/1/journal").session(aisuluSession))
            .andExpect(status().isForbidden());
    }

    @Test
    void scheduleJournalTranscriptAndStudyPlanWorkForAuthenticatedStudent() throws Exception {
        MockHttpSession nurbiSession = loginAs("nurbi@arqa.edu.kz", "Student123!");

        mockMvc.perform(get("/api/dashboard").session(nurbiSession))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.user.email", is("nurbi@arqa.edu.kz")))
            .andExpect(jsonPath("$.cumulativeGpa", notNullValue()));

        mockMvc.perform(get("/api/schedule?week=1").session(nurbiSession))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$", hasSize(greaterThan(0))));

        mockMvc.perform(get("/api/journal").session(nurbiSession))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$", hasSize(3)));

        mockMvc.perform(get("/api/transcript").session(nurbiSession))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.semesters", hasSize(2)));

        mockMvc.perform(get("/api/study-plan").session(nurbiSession))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$", hasSize(4)));

        // Server-backed Game Hub summary, Quiz Duel reward & Shop purchase
        mockMvc.perform(get("/api/gamehub/summary").session(nurbiSession))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.shopItems", hasSize(4)))
            .andExpect(jsonPath("$.leaderboard", hasSize(greaterThan(0))));

        mockMvc.perform(post("/api/gamehub/duel/complete")
                .with(csrf())
                .session(nurbiSession)
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"correctAnswers\":4,\"totalQuestions\":5}"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.victory", is(true)))
            .andExpect(jsonPath("$.xpAwarded", is(80)));

        mockMvc.perform(post("/api/gamehub/shop/buy")
                .with(csrf())
                .session(nurbiSession)
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"itemCode\":\"COFFEE_20\"}"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.purchases[0].itemCode", is("COFFEE_20")));

        // SmartStudent unified frontend assets & Game Hub delta sync
        mockMvc.perform(get("/index.html"))
            .andExpect(status().isOk());
        mockMvc.perform(get("/teacher.html"))
            .andExpect(status().isOk());
        mockMvc.perform(get("/gamehub.html"))
            .andExpect(status().isOk());

        mockMvc.perform(post("/api/gamehub/reward")
                .with(csrf())
                .session(nurbiSession)
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"xpAdd\":60,\"crownsDelta\":15}"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.crowns", greaterThan(0)));

        MockHttpSession daniyarSession = loginAs("teacher@arqa.edu.kz", "Teacher123!");
        mockMvc.perform(post("/api/teacher/enrollments/1/reward")
                .with(csrf())
                .session(daniyarSession)
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"xpAdd\":50,\"crownsDelta\":15}"))
            .andExpect(status().isOk());
    }

    @Test
    void loginRateLimiterBlocksBruteForce() throws Exception {
        String email = "ratelimit.test@arqa.edu.kz";
        for (int i = 0; i < 5; i++) {
            mockMvc.perform(post("/api/auth/login")
                    .with(csrf())
                    .contentType(MediaType.APPLICATION_JSON)
                    .content("{\"email\":\"" + email + "\",\"password\":\"wrong\"}"))
                .andExpect(status().isUnauthorized());
        }
        mockMvc.perform(post("/api/auth/login")
                .with(csrf())
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"email\":\"" + email + "\",\"password\":\"wrong\"}"))
            .andExpect(status().isTooManyRequests());
    }

    @Test
    void studentRegistrationTargetedPersonalAssignmentAndExtensionsWork() throws Exception {
        mockMvc.perform(get("/api/auth/groups"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$", hasSize(greaterThanOrEqualTo(2))));

        MvcResult regRes = mockMvc.perform(post("/api/auth/register")
                .with(csrf())
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"fullName\":\"Диана Нурлан\",\"email\":\"diana.new@arqa.edu.kz\",\"groupCode\":\"2ПО-225\",\"password\":\"Student123!\"}"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.role", is("STUDENT")))
            .andExpect(jsonPath("$.groupCode", is("2ПО-225")))
            .andReturn();

        MockHttpSession dianaSession = (MockHttpSession) regRes.getRequest().getSession(false);
        mockMvc.perform(get("/api/journal").session(dianaSession))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$", hasSize(3)));

        // Teacher creates a PERSONAL assignment strictly for Nurbi (id = 1) in offering 1 (2ПО-225 · CS201)
        MockHttpSession daniyarSession = loginAs("teacher@arqa.edu.kz", "Teacher123!");
        MvcResult personalRes = mockMvc.perform(post("/api/teacher/assignments")
                .with(csrf())
                .session(daniyarSession)
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"courseOfferingId\":1,\"targetStudentId\":1,\"title\":\"Индивидуальная защита проекта\",\"description\":\"Личное задание для Нурби\",\"dueAt\":\"2026-12-20T18:00:00Z\",\"maxScore\":100,\"allowedFormats\":\"PDF,PY\"}"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.personal", is(true)))
            .andExpect(jsonPath("$.targetStudentId", is(1)))
            .andReturn();

        String personalJson = personalRes.getResponse().getContentAsString();
        String personalId = personalJson.replaceFirst(".*?\"id\":(\\d+).*", "$1");

        // Nurbi sees the personal assignment
        MockHttpSession nurbiSession = loginAs("nurbi@arqa.edu.kz", "Student123!");
        mockMvc.perform(get("/api/assignments").session(nurbiSession))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$[?(@.title == 'Индивидуальная защита проекта')].personal", contains(true)));

        // Alikhan (same group 2ПО-225!) MUST NOT see Nurbi's personal assignment and MUST get 403 on submit
        MockHttpSession alikhanSession = loginAs("alikhan@arqa.edu.kz", "Student123!");
        mockMvc.perform(get("/api/assignments").session(alikhanSession))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$[?(@.title == 'Индивидуальная защита проекта')]", empty()));

        mockMvc.perform(multipart("/api/assignments/" + personalId + "/submissions")
                .param("note", "Попытка сдать чужое задание")
                .with(csrf())
                .session(alikhanSession))
            .andExpect(status().isForbidden());

        // Ensure Nurbi has >= 100 crowns even if an earlier test spent crowns in the shop, then request +24h extension
        mockMvc.perform(post("/api/teacher/enrollments/1/reward")
                .with(csrf())
                .session(daniyarSession)
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"xpAdd\":25,\"crownsDelta\":50}"))
            .andExpect(status().isOk());

        MvcResult extRes = mockMvc.perform(post("/api/assignments/" + personalId + "/extension")
                .with(csrf())
                .session(nurbiSession)
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"reason\":\"Нужно +24 часа на тесты\"}"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.status", is("PENDING")))
            .andReturn();

        String extId = extRes.getResponse().getContentAsString().replaceFirst(".*?\"id\":(\\d+).*", "$1");

        mockMvc.perform(post("/api/teacher/extensions/" + extId + "/resolve")
                .with(csrf())
                .session(daniyarSession)
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"status\":\"APPROVED\"}"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.status", is("APPROVED")));

        // Teacher can filter their assignments by scope=PERSONAL
        mockMvc.perform(get("/api/teacher/assignments?scope=PERSONAL").session(daniyarSession))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$[?(@.title == 'Индивидуальная защита проекта')]", hasSize(1)));
    }

    @Test
    void teacherMultiFileAssignmentAndStudentMultiFileSubmissionWork() throws Exception {
        MockHttpSession daniyarSession = loginAs("teacher@arqa.edu.kz", "Teacher123!");

        MockMultipartFile guidePdf = new MockMultipartFile("files", "методичка.pdf", "application/pdf", "%PDF-1.4\n%guide\n".getBytes());
        MockMultipartFile starterPy = new MockMultipartFile("files", "starter_template.py", "text/plain", "def solve(data):\n    return len(data)\n".getBytes());

        MvcResult createdTask = mockMvc.perform(multipart("/api/teacher/assignments")
                .file(guidePdf)
                .file(starterPy)
                .param("courseOfferingId", "1")
                .param("title", "Лабораторная №6: Мультифайловый проект")
                .param("description", "Скачайте методичку и шаблон, затем прикрепите код и отчёт")
                .param("dueAt", "2026-12-25T18:00:00Z")
                .param("maxScore", "100")
                .param("allowedFormats", "PDF,PY,TXT,PNG")
                .with(csrf())
                .session(daniyarSession))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.attachments", hasSize(2)))
            .andReturn();

        String taskBody = createdTask.getResponse().getContentAsString();
        String newTaskId = taskBody.replaceFirst(".*?\"id\":(\\d+).*", "$1");
        String firstAttUrl = taskBody.replaceFirst(".*?\"downloadUrl\":\"([^\"]+)\".*", "$1");

        // Enrolled student (Nurbi) sees both teacher attachments and can download them
        MockHttpSession nurbiSession = loginAs("nurbi@arqa.edu.kz", "Student123!");
        mockMvc.perform(get("/api/assignments").session(nurbiSession))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$[?(@.title == 'Лабораторная №6: Мультифайловый проект')].attachments[*]", hasSize(2)));

        mockMvc.perform(get(firstAttUrl).session(nurbiSession))
            .andExpect(status().isOk())
            .andExpect(header().string("X-Content-Type-Options", "nosniff"));

        // Unenrolled student from another group (Aidana, IT-24-2 -> offering 4, NOT offering 1) MUST NOT download offering 1's file
        MockHttpSession aidanaSession = loginAs("aidana@arqa.edu.kz", "Student123!");
        mockMvc.perform(get(firstAttUrl).session(aidanaSession))
            .andExpect(status().isForbidden());

        // Student (Nurbi) submits THREE files at once in a single submission
        MockMultipartFile solPy = new MockMultipartFile("files", "solution.py", "text/plain", "print('ok')\n".getBytes());
        MockMultipartFile reportPdf = new MockMultipartFile("files", "report.pdf", "application/pdf", "%PDF-1.4\n%report\n".getBytes());
        MockMultipartFile readmeTxt = new MockMultipartFile("files", "README.txt", "text/plain", "Запуск: python solution.py\n".getBytes());

        MvcResult multiSubRes = mockMvc.perform(multipart("/api/assignments/" + newTaskId + "/submissions")
                .file(solPy)
                .file(reportPdf)
                .file(readmeTxt)
                .param("note", "Прикрепил все 3 файла проекта")
                .with(csrf())
                .session(nurbiSession))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.files", hasSize(3)))
            .andReturn();

        // Teacher sees ALL 3 student files in /api/teacher/submissions and can download each one
        mockMvc.perform(get("/api/teacher/submissions").session(daniyarSession))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$[?(@.assignmentTitle == 'Лабораторная №6: Мультифайловый проект')].files[*]", hasSize(3)));

        String subBody = multiSubRes.getResponse().getContentAsString();
        String secondSubFileUrl = subBody.replaceFirst(".*?\"files\":\\[\\{[^}]+\\},\\{[^}]*?\"downloadUrl\":\"([^\"]+)\".*", "$1");

        mockMvc.perform(get(secondSubFileUrl).session(daniyarSession))
            .andExpect(status().isOk())
            .andExpect(header().string("Content-Type", "application/pdf"));

        // Another student (Alikhan) MUST NOT be able to download Nurbi's 2nd file either
        MockHttpSession alikhanSession = loginAs("alikhan@arqa.edu.kz", "Student123!");
        mockMvc.perform(get(secondSubFileUrl).session(alikhanSession))
            .andExpect(status().isForbidden());
    }
}
