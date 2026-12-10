package com.happypaws.backend.config;

import com.happypaws.backend.entity.*;
import com.happypaws.backend.enums.*;
import com.happypaws.backend.repository.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.core.annotation.Order;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.sql.Timestamp;
import java.time.LocalDate;
import java.time.LocalDateTime;

/** Loads realistic sample data for demos. Runs once; skipped if the demo clinics already exist. */
@Slf4j
@Component
@Order(10)
@RequiredArgsConstructor
public class DemoDataSeeder implements CommandLineRunner {

    private static final String MARKER = "VC/CMB/2019/0142";
    private static final String DEMO_PASSWORD = "Demo1234";

    private final UserRepository userRepository;
    private final ClinicRepository clinicRepository;
    private final PetRepository petRepository;
    private final QuestionRepository questionRepository;
    private final AnswerRepository answerRepository;
    private final ReplyRepository replyRepository;
    private final ConversationRepository conversationRepository;
    private final MessageRepository messageRepository;
    private final PasswordEncoder passwordEncoder;
    private final JdbcTemplate jdbc;

    @Value("${app.demo.enabled:false}")
    private boolean enabled;

    private String hash;
    private LocalDateTime now;

    @Override
    public void run(String... args) {
        if (!enabled) return;
        if (clinicRepository.findAll().stream().anyMatch(c -> MARKER.equals(c.getRegistrationNumber()))) {
            log.info("Demo data already loaded, skipping.");
            return;
        }
        hash = passwordEncoder.encode(DEMO_PASSWORD);
        now = LocalDateTime.now();
        LocalDate today = LocalDate.now();

        // ---------- Clinics ----------
        Clinic colombo = clinic("Paws & Claws Animal Hospital", MARKER, "42 Havelock Road, Colombo 05", "Colombo",
                "011 258 4471", "Vaccinations, Surgery, Dental care, 24-hour emergency, Grooming",
                ClinicStatus.APPROVED, "Registration checked. Recommend approval.", 90);
        Clinic kandy = clinic("Kandy Pet Care Centre", "VC/KDY/2017/0088", "118 Peradeniya Road, Kandy", "Kandy",
                "081 223 9910", "Vaccinations, Skin treatment, Deworming, X-ray, Pet boarding",
                ClinicStatus.APPROVED, "All documents in order.", 80);
        Clinic galle = clinic("Galle Fort Vet Clinic", "VC/GLE/2020/0215", "15 Wakwella Road, Galle", "Galle",
                "091 224 7755", "Vaccinations, X-ray, Surgery, Nutrition advice",
                ClinicStatus.APPROVED, null, 70);
        Clinic negombo = clinic("Negombo Animal Clinic", "VC/GMP/2018/0131", "77 Lewis Place, Negombo", "Gampaha",
                "031 227 6630", "Vaccinations, Birds and exotic pets, Microchipping, Deworming",
                ClinicStatus.APPROVED, null, 60);
        Clinic jaffna = clinic("Jaffna Veterinary Centre", "VC/JAF/2023/0047", "24 Hospital Road, Jaffna", "Jaffna",
                "021 222 3418", "Vaccinations, Farm animals, Surgery",
                ClinicStatus.PENDING, "Registration number found on the council list. Waiting for a copy of the practice licence.", 1);

        // ---------- Clinic accounts ----------
        User ruwan = clinicAdmin("Ruwan Jayasinghe", "ruwan@demo.happypaws.lk", "077 412 8830", colombo, true);
        User nimal = staff("Dr. Nimal Perera", "nimal@demo.happypaws.lk", colombo, StaffTitle.VETERINARY_SURGEON);
        User sanduni = staff("Sanduni Fernando", "sanduni@demo.happypaws.lk", colombo, StaffTitle.VET_NURSE);

        clinicAdmin("Chamari Wickramasinghe", "chamari@demo.happypaws.lk", "071 588 2041", kandy, true);
        User kasun = staff("Dr. Kasun Bandara", "kasun@demo.happypaws.lk", kandy, StaffTitle.VETERINARY_SURGEON);
        User ishara = staff("Ishara Dissanayake", "ishara@demo.happypaws.lk", kandy, StaffTitle.ASSISTANT);

        clinicAdmin("Pradeep Gunawardena", "pradeep@demo.happypaws.lk", "076 330 9182", galle, true);
        User amaya = staff("Dr. Amaya Weerasinghe", "amaya@demo.happypaws.lk", galle, StaffTitle.VETERINARY_SURGEON);

        clinicAdmin("Mohamed Rizwan", "rizwan@demo.happypaws.lk", "075 641 7720", negombo, true);
        User thilini = staff("Dr. Thilini Abeysekara", "thilini@demo.happypaws.lk", negombo, StaffTitle.VETERINARY_SURGEON);

        clinicAdmin("Dr. Arun Sivakumar", "arun@demo.happypaws.lk", "077 905 1163", jaffna, false);

        // ---------- Pet owners and pets ----------
        User dinithi = owner("Dinithi Ratnayake", "dinithi@demo.happypaws.lk", "077 123 4567", 40);
        User tharindu = owner("Tharindu Silva", "tharindu@demo.happypaws.lk", "071 234 5678", 35);
        User fathima = owner("Fathima Nazeer", "fathima@demo.happypaws.lk", "075 345 6789", 30);
        User kevin = owner("Kevin Fernando", "kevin@demo.happypaws.lk", "076 456 7890", 25);
        User hiruni = owner("Hiruni Jayawardena", "hiruni@demo.happypaws.lk", "078 567 8901", 10);
        User spammer = account("Pet Deals LK", "deals@demo.happypaws.lk", null, Role.OWNER, null, null, false, 3);

        Pet bruno = pet(dinithi, "Bruno", "Dog", "Labrador Retriever", today.minusYears(4).minusMonths(2), 28.5, "Male", true);
        Pet mimi = pet(dinithi, "Mimi", "Cat", "Persian", today.minusWeeks(11), 1.2, "Female", false);
        Pet rocky = pet(tharindu, "Rocky", "Dog", "German Shepherd", today.minusYears(6), 34.0, "Male", true);
        Pet luna = pet(fathima, "Luna", "Cat", "Domestic Shorthair", today.minusYears(2).minusMonths(3), 3.4, "Female", true);
        Pet kiwi = pet(fathima, "Kiwi", "Bird", "Budgerigar", today.minusYears(3), 0.04, "Male", false);
        Pet max = pet(kevin, "Max", "Dog", "Sri Lankan mixed breed", today.minusYears(5), 18.0, "Male", true);
        Pet coco = pet(hiruni, "Coco", "Rabbit", "Holland Lop", today.minusYears(2), 1.6, "Female", false);

        // ---------- Questions, answers and replies ----------
        Question q1 = question(dinithi, mimi, null, QuestionCategory.VACCINE, QuestionStatus.RESOLVED,
                "When should my Persian kitten get her first vaccinations?",
                "We brought Mimi home last week. She's about 9 weeks old and the breeder said she hasn't had any vaccines yet. "
                        + "Which vaccines does she need, and is it safe to take her outside before she's vaccinated?",
                ago(9, 0));
        Answer a1 = answer(q1, nimal, 3, ago(8, 20),
                "Hi Dinithi, 9 weeks is the right time to start. Kittens usually get a core vaccine that protects against "
                        + "feline panleukopenia, calicivirus and herpesvirus, followed by a booster 3 to 4 weeks later. "
                        + "Rabies vaccination is given from around 12 weeks of age.\n\n"
                        + "Until the course is complete, keep Mimi indoors and away from unvaccinated cats. We'd also recommend "
                        + "deworming before the first injection. You're welcome to book a kitten check-up and we'll set up a full schedule for her.");
        reply(a1, dinithi, ago(8, 18), "Thank you doctor! Should I bring a stool sample for the deworming?");
        reply(a1, nimal, ago(8, 16), "Not needed for a routine kitten deworm. If you've noticed diarrhoea, bring a fresh sample and we'll check it.");

        Question q2 = question(tharindu, rocky, null, QuestionCategory.DISEASE, QuestionStatus.ANSWERED,
                "My German Shepherd has been limping on his back leg for 3 days",
                "Rocky started limping on his right back leg after playing fetch on Saturday. He still eats normally but doesn't "
                        + "want to climb stairs and sometimes holds the leg up. There's no visible wound. Should I wait or bring him in?",
                ago(5, 0));
        Answer a2 = answer(q2, kasun, 2, ago(4, 22),
                "Three days of lameness without improvement is worth an examination. After a game of fetch, a soft-tissue strain "
                        + "or a cruciate ligament injury in the knee are common causes, and German Shepherds can also have hip problems.\n\n"
                        + "Please rest him meanwhile: short leash walks only, no running or stairs. Don't give human painkillers like "
                        + "paracetamol or ibuprofen, as they can be dangerous for dogs. We'd examine the knee and hip and may suggest an X-ray.");
        answer(q2, amaya, 0, ago(4, 10),
                "I agree with resting him. If he stops putting any weight on the leg, or the joint looks swollen or feels hot, "
                        + "please see a vet the same day.");
        reply(a2, tharindu, ago(4, 20), "Thanks, we'll keep him rested. I've messaged your clinic to book the X-ray.");

        Question q3 = question(fathima, luna, null, QuestionCategory.FOOD, QuestionStatus.ANSWERED,
                "Is it safe to give my cat leftover fish curry?",
                "Luna loves fish and keeps begging whenever we eat. Is it okay to give her some of our fish curry if I remove the bones?",
                ago(4, 0));
        answer(q3, sanduni, 1, ago(3, 20),
                "It's best not to. Curry usually contains onion, garlic, chilli and salt. Onion and garlic in particular are toxic "
                        + "to cats, even when cooked.\n\n"
                        + "If you'd like to give Luna fish as a treat, a small amount of plain boiled fish with all the bones removed is fine. "
                        + "Her main diet should still be a complete cat food so she gets the taurine and nutrients she needs.");

        Question q4 = question(kevin, max, kandy, QuestionCategory.DISEASE, QuestionStatus.ANSWERED,
                "Found several ticks on my dog after a walk",
                "We took Max for a walk near Udawattakele and I found 5 or 6 ticks on his ears and neck. I removed what I could. "
                        + "Do I need to worry about tick fever?",
                ago(3, 0));
        answer(q4, kasun, 2, ago(2, 21),
                "Good job removing them quickly. Ticks in Sri Lanka can spread blood parasites such as Ehrlichia and Babesia, "
                        + "often called tick fever. Signs usually appear one to three weeks later: low energy, loss of appetite, fever, "
                        + "pale gums or bleeding from the nose.\n\n"
                        + "Keep a close eye on Max for the next few weeks and start a regular tick preventive. If you notice any of "
                        + "those signs, bring him in for a blood test.");
        answer(q4, ishara, 0, ago(2, 19),
                "We stock several vet-approved tick preventives at the clinic, including spot-on treatments and chewable tablets. "
                        + "You're welcome to drop by to pick one up, no appointment needed.");

        Question q5 = question(fathima, kiwi, negombo, QuestionCategory.BEHAVIOUR, QuestionStatus.ANSWERED,
                "My budgie keeps plucking his own feathers",
                "Kiwi has started pulling out feathers from his chest over the past two weeks. He lives alone in a cage in our "
                        + "living room. Is he sick or just bored?",
                ago(2, 0));
        answer(q5, thilini, 1, ago(1, 22),
                "Feather plucking can have medical causes, such as mites, skin infections or nutritional problems, as well as "
                        + "behavioural ones like boredom or stress. Budgies are very social birds, and a single bird can get lonely.\n\n"
                        + "We'd recommend a check-up to rule out mites and infection first. At home, add a few new toys and perches, "
                        + "give him time out of the cage, and offer fresh greens alongside his seed mix.");

        question(hiruni, coco, null, QuestionCategory.FOOD, QuestionStatus.OPEN,
                "Which vegetables are safe to feed my rabbit every day?",
                "Coco is 2 years old. She eats rabbit pellets and hay. I want to add fresh vegetables but I'm not sure which ones "
                        + "are safe. Can she have carrots, gotukola or cabbage?",
                ago(0, 20));

        question(dinithi, bruno, null, QuestionCategory.GROOMING, QuestionStatus.OPEN,
                "How often should I bathe my Labrador in this humid weather?",
                "Bruno gets smelly very quickly during the monsoon. I've been bathing him every week with a human shampoo. "
                        + "Is that too often?",
                ago(0, 6));

        Question q8 = question(tharindu, null, null, QuestionCategory.OTHER, QuestionStatus.ANSWERED,
                "Is there a 24-hour emergency vet in Colombo?",
                "We're moving to Colombo next month. In case of an emergency at night, which clinics are open 24 hours? "
                        + "It would be good to know in advance.",
                ago(1, 4));
        answer(q8, ruwan, 0, ago(0, 22),
                "Paws & Claws Animal Hospital has a vet on call 24 hours a day for emergencies. Please call 011 258 4471 before "
                        + "coming in so the team can prepare. Welcome to Colombo!");

        Question q9 = question(kevin, max, null, QuestionCategory.VACCINE, QuestionStatus.ANSWERED,
                "Does my dog need a rabies booster every year?",
                "Max got his rabies vaccine last year and his vaccination card says the booster is due this month. "
                        + "Is it really needed every year?",
                ago(7, 0));
        answer(q9, amaya, 2, ago(6, 20),
                "Yes, we recommend keeping Max's rabies vaccination up to date every year. Rabies is still present in Sri Lanka "
                        + "and is always fatal once symptoms start. An up-to-date record is also important if he ever bites someone, "
                        + "or needs to travel or go into boarding.\n\n"
                        + "We can give the booster together with his yearly health check.");

        question(spammer, null, null, QuestionCategory.OTHER, QuestionStatus.HIDDEN,
                "BUY CHEAP PET MEDICINE ONLINE!!! 70% OFF",
                "Best prices for dog and cat medicine, no prescription needed. WhatsApp us now for wholesale deals. Limited offer!!!",
                ago(2, 6));

        // ---------- Private chats ----------
        Conversation c1 = conversation(dinithi, colombo, mimi, q1, "Booking Mimi's first vaccination", ConversationStatus.OPEN, ago(8, 15));
        message(c1, dinithi, "Hi, I'd like to bring Mimi in for her first vaccines. Are you open this Saturday morning?", ago(8, 15), ago(8, 14));
        message(c1, nimal, "Hi Dinithi! Yes, Saturday from 9 am to 1 pm. Shall I put you down for 10 am?", ago(8, 14), ago(8, 13));
        message(c1, dinithi, "10 am is perfect. Do I need to bring anything?", ago(8, 13), ago(8, 12));
        message(c1, sanduni, "Just her breeder's records if you have them, and please bring her in a closed carrier. See you on Saturday!", ago(8, 12), ago(8, 10));
        message(c1, sanduni, "Hi Dinithi, a reminder that Mimi's booster is due next week. Reply here and we'll find a time that suits you.", ago(0, 20), null);

        Conversation c2 = conversation(tharindu, kandy, rocky, q2, "X-ray for Rocky's back leg", ConversationStatus.OPEN, ago(4, 19));
        message(c2, tharindu, "Hi, Rocky is still limping. Can we book the X-ray Dr. Kasun mentioned?", ago(4, 19), ago(4, 18));
        message(c2, kasun, "Of course. Can you come tomorrow at 4.30 pm? Please don't feed him after 10 am in case we need to sedate him for the X-ray.", ago(4, 18), ago(4, 17));
        message(c2, tharindu, "Okay, see you tomorrow.", ago(4, 17), ago(4, 16));
        message(c2, tharindu, "Hi doctor, the medicine is helping and he's putting more weight on the leg now. Should he still avoid stairs?", ago(0, 3), null);

        Conversation c3 = conversation(kevin, galle, max, q9, "Max's rabies booster", ConversationStatus.CLOSED, ago(6, 18));
        message(c3, kevin, "Hi, can I bring Max in for his rabies booster on Thursday?", ago(6, 18), ago(6, 17));
        message(c3, amaya, "Thursday is fine. We're open until 6 pm.", ago(6, 17), ago(6, 16));
        message(c3, kevin, "Done, thanks for the quick appointment!", ago(5, 2), ago(5, 1));

        log.info("Demo data loaded: 5 clinics, 16 users, 7 pets, 10 questions, 3 chats. Demo password for all demo accounts: {}", DEMO_PASSWORD);
    }

    // ================= helpers =================

    private Timestamp ts(LocalDateTime t) {
        return Timestamp.valueOf(t);
    }

    private LocalDateTime ago(int days, int hours) {
        return now.minusDays(days).minusHours(hours);
    }

    private void backdate(String table, String column, Long id, LocalDateTime t) {
        jdbc.update("UPDATE " + table + " SET " + column + " = ? WHERE id = ?", ts(t), id);
    }

    private Clinic clinic(String name, String reg, String address, String district, String phone, String services,
                          ClinicStatus status, String staffNote, int daysAgo) {
        boolean approved = status == ClinicStatus.APPROVED;
        Clinic c = clinicRepository.save(Clinic.builder()
                .name(name).registrationNumber(reg).address(address).district(district).phone(phone)
                .servicesOffered(services).status(status).staffNote(staffNote)
                .reviewNote(approved ? "Welcome to Happy Paws!" : null)
                .reviewedAt(approved ? now.minusDays(daysAgo - 1) : null)
                .build());
        backdate("clinics", "created_at", c.getId(), now.minusDays(daysAgo));
        return c;
    }

    private User account(String name, String email, String phone, Role role, Clinic clinic, StaffTitle title,
                         boolean enabled, int daysAgo) {
        User u = userRepository.save(User.builder()
                .fullName(name).email(email).password(hash).phone(phone).role(role)
                .clinic(clinic).staffTitle(title).enabled(enabled)
                .build());
        backdate("users", "created_at", u.getId(), now.minusDays(daysAgo));
        return u;
    }

    private User owner(String name, String email, String phone, int daysAgo) {
        return account(name, email, phone, Role.OWNER, null, null, true, daysAgo);
    }

    private User clinicAdmin(String name, String email, String phone, Clinic clinic, boolean enabled) {
        return account(name, email, phone, Role.CLINIC_ADMIN, clinic, null, enabled, enabled ? 60 : 1);
    }

    private User staff(String name, String email, Clinic clinic, StaffTitle title) {
        return account(name, email, null, Role.CLINIC_STAFF, clinic, title, true, 45);
    }

    private Pet pet(User owner, String name, String species, String breed, LocalDate birth, double kg,
                    String gender, boolean vaccinated) {
        return petRepository.save(Pet.builder()
                .owner(owner).name(name).species(species).breed(breed).birthDate(birth)
                .weightKg(kg).gender(gender).vaccinated(vaccinated)
                .build());
    }

    private Question question(User owner, Pet pet, Clinic target, QuestionCategory category, QuestionStatus status,
                              String title, String description, LocalDateTime at) {
        Question q = questionRepository.save(Question.builder()
                .owner(owner).pet(pet).targetClinic(target).category(category).status(status)
                .title(title).description(description)
                .build());
        jdbc.update("UPDATE questions SET created_at = ?, updated_at = ? WHERE id = ?", ts(at), ts(at), q.getId());
        return q;
    }

    private Answer answer(Question q, User author, int helpful, LocalDateTime at, String content) {
        Answer a = answerRepository.save(Answer.builder()
                .question(q).author(author).clinic(author.getClinic()).content(content).helpfulCount(helpful)
                .build());
        backdate("answers", "created_at", a.getId(), at);
        return a;
    }

    private void reply(Answer a, User author, LocalDateTime at, String content) {
        Reply r = replyRepository.save(Reply.builder().answer(a).author(author).content(content).build());
        backdate("replies", "created_at", r.getId(), at);
    }

    private Conversation conversation(User owner, Clinic clinic, Pet pet, Question q, String subject,
                                      ConversationStatus status, LocalDateTime at) {
        Conversation c = conversationRepository.save(Conversation.builder()
                .owner(owner).clinic(clinic).pet(pet).question(q).subject(subject).status(status).lastMessageAt(at)
                .build());
        backdate("conversations", "created_at", c.getId(), at);
        return c;
    }

    private void message(Conversation c, User sender, String content, LocalDateTime at, LocalDateTime readAt) {
        Message m = messageRepository.save(Message.builder()
                .conversation(c).sender(sender).content(content).readAt(readAt)
                .build());
        backdate("messages", "sent_at", m.getId(), at);
        jdbc.update("UPDATE conversations SET last_message_at = ? WHERE id = ? AND last_message_at < ?", ts(at), c.getId(), ts(at));
    }
}
