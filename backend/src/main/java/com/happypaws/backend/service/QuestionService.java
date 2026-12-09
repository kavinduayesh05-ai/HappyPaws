package com.happypaws.backend.service;

import com.happypaws.backend.dto.PageResponse;
import com.happypaws.backend.dto.pet.PetResponse;
import com.happypaws.backend.dto.question.*;
import com.happypaws.backend.entity.*;
import com.happypaws.backend.enums.ClinicStatus;
import com.happypaws.backend.enums.QuestionCategory;
import com.happypaws.backend.enums.QuestionStatus;
import com.happypaws.backend.exception.ApiException;
import com.happypaws.backend.repository.*;
import com.happypaws.backend.security.AppUserPrincipal;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class QuestionService {

    private final QuestionRepository questionRepository;
    private final AnswerRepository answerRepository;
    private final ReplyRepository replyRepository;
    private final ClinicRepository clinicRepository;
    private final UserRepository userRepository;
    private final PetService petService;
    private final EmailService emailService;

    // ================= Public =================

    @Transactional(readOnly = true)
    public PageResponse<QuestionSummary> list(QuestionCategory category, int page, int size) {
        Pageable pageable = PageRequest.of(Math.max(page, 0), Math.min(Math.max(size, 1), 50),
                Sort.by(Sort.Direction.DESC, "createdAt"));
        Page<Question> result = (category == null)
                ? questionRepository.findByStatusNot(QuestionStatus.HIDDEN, pageable)
                : questionRepository.findByCategoryAndStatusNot(category, QuestionStatus.HIDDEN, pageable);
        return PageResponse.from(result.map(this::toSummary));
    }

    @Transactional(readOnly = true)
    public QuestionDetail getDetail(Long id) {
        Question q = findQuestion(id);
        if (q.getStatus() == QuestionStatus.HIDDEN) throw ApiException.notFound("Question not found");
        return toDetail(q);
    }

    // ================= Pet owner =================

    @Transactional
    public QuestionDetail ask(QuestionRequest req, AppUserPrincipal owner) {
        Pet pet = req.petId() != null ? petService.findOwned(req.petId(), owner) : null;

        Clinic target = null;
        if (req.targetClinicId() != null) {
            target = clinicRepository.findById(req.targetClinicId())
                    .filter(c -> c.getStatus() == ClinicStatus.APPROVED)
                    .orElseThrow(() -> ApiException.notFound("Clinic not found"));
        }

        Question q = questionRepository.save(Question.builder()
                .owner(userRepository.getReferenceById(owner.getId()))
                .pet(pet)
                .targetClinic(target)
                .title(req.title().trim())
                .description(req.description().trim())
                .category(req.category())
                .status(QuestionStatus.OPEN)
                .build());

        return toDetail(q);
    }

    @Transactional(readOnly = true)
    public List<QuestionSummary> myQuestions(AppUserPrincipal owner) {
        return questionRepository.findByOwnerIdOrderByCreatedAtDesc(owner.getId())
                .stream().map(this::toSummary).toList();
    }

    @Transactional
    public QuestionDetail resolve(Long id, AppUserPrincipal owner) {
        Question q = findQuestion(id);
        requireQuestionOwner(q, owner);
        q.setStatus(QuestionStatus.RESOLVED);
        return toDetail(q);
    }

    @Transactional
    public AnswerResponse markHelpful(Long answerId, AppUserPrincipal owner) {
        Answer a = findAnswer(answerId);
        requireQuestionOwner(a.getQuestion(), owner);
        a.setHelpfulCount(a.getHelpfulCount() + 1);
        return toAnswer(a);
    }

    // ================= Clinic =================

    @Transactional(readOnly = true)
    public List<QuestionSummary> clinicInbox(AppUserPrincipal staff) {
        return questionRepository.findInbox(staff.getClinicId(),
                        List.of(QuestionStatus.OPEN, QuestionStatus.ANSWERED))
                .stream().map(this::toSummary).toList();
    }

    /** A clinic answers a question by commenting on it. */
    @Transactional
    public AnswerResponse answer(Long questionId, ContentRequest req, AppUserPrincipal staff) {
        Question q = findQuestion(questionId);
        if (q.getStatus() == QuestionStatus.HIDDEN) throw ApiException.notFound("Question not found");
        if (q.getTargetClinic() != null && !q.getTargetClinic().getId().equals(staff.getClinicId())) {
            throw ApiException.forbidden("This question was asked to a different clinic");
        }

        Answer a = answerRepository.save(Answer.builder()
                .question(q)
                .author(userRepository.getReferenceById(staff.getId()))
                .clinic(clinicRepository.getReferenceById(staff.getClinicId()))
                .content(req.content().trim())
                .build());

        if (q.getStatus() == QuestionStatus.OPEN) q.setStatus(QuestionStatus.ANSWERED);

        emailService.sendAnswerNotification(q.getOwner().getEmail(), q.getOwner().getFullName(), q.getTitle(),
                clinicRepository.findById(staff.getClinicId()).map(Clinic::getName).orElse("A clinic"), q.getId());
        return toAnswer(answerRepository.findById(a.getId()).orElseThrow());
    }

    // ================= Replies (owner of the question or the answering clinic) =================

    @Transactional
    public ReplyResponse reply(Long answerId, ContentRequest req, AppUserPrincipal user) {
        Answer a = findAnswer(answerId);
        boolean isQuestionOwner = a.getQuestion().getOwner().getId().equals(user.getId());
        boolean isAnsweringClinic = user.getClinicId() != null && user.getClinicId().equals(a.getClinic().getId());
        if (!isQuestionOwner && !isAnsweringClinic) {
            throw ApiException.forbidden("Only the question owner or the answering clinic can reply");
        }
        Reply r = replyRepository.save(Reply.builder()
                .answer(a)
                .author(userRepository.getReferenceById(user.getId()))
                .content(req.content().trim())
                .build());
        return toReply(replyRepository.findById(r.getId()).orElseThrow());
    }

    // ================= Moderation (admin + system staff) =================

    @Transactional
    public void hideQuestion(Long id) {
        findQuestion(id).setStatus(QuestionStatus.HIDDEN);
    }

    @Transactional
    public void hideAnswer(Long id) {
        findAnswer(id).setHidden(true);
    }

    @Transactional
    public void restoreQuestion(Long id) {
        Question q = findQuestion(id);
        if (q.getStatus() != QuestionStatus.HIDDEN) return;
        q.setStatus(answerRepository.countByQuestionIdAndHiddenFalse(id) > 0 ? QuestionStatus.ANSWERED : QuestionStatus.OPEN);
    }

    @Transactional
    public void restoreAnswer(Long id) {
        findAnswer(id).setHidden(false);
    }

    @Transactional(readOnly = true)
    public HiddenContent hiddenContent() {
        List<QuestionSummary> questions = questionRepository.findByStatusOrderByUpdatedAtDesc(QuestionStatus.HIDDEN)
                .stream().map(this::toSummary).toList();
        List<HiddenAnswer> answers = answerRepository.findByHiddenTrueOrderByCreatedAtDesc().stream()
                .map(a -> new HiddenAnswer(a.getId(), a.getContent(), a.getAuthor().getFullName(),
                        a.getClinic().getName(), a.getQuestion().getId(), a.getQuestion().getTitle(), a.getCreatedAt()))
                .toList();
        return new HiddenContent(questions, answers);
    }

    // ================= helpers =================

    private Question findQuestion(Long id) {
        return questionRepository.findById(id).orElseThrow(() -> ApiException.notFound("Question not found"));
    }

    private Answer findAnswer(Long id) {
        return answerRepository.findById(id).orElseThrow(() -> ApiException.notFound("Answer not found"));
    }

    private void requireQuestionOwner(Question q, AppUserPrincipal user) {
        if (!q.getOwner().getId().equals(user.getId())) {
            throw ApiException.forbidden("Only the person who asked can do this");
        }
    }

    private QuestionSummary toSummary(Question q) {
        String d = q.getDescription();
        String excerpt = d.length() > 160 ? d.substring(0, 160).trim() + "…" : d;
        return new QuestionSummary(
                q.getId(), q.getTitle(), excerpt, q.getCategory(), q.getStatus(),
                q.getOwner().getFullName(),
                q.getPet() != null ? q.getPet().getName() : null,
                q.getPet() != null ? q.getPet().getBreed() : null,
                q.getTargetClinic() != null ? q.getTargetClinic().getId() : null,
                q.getTargetClinic() != null ? q.getTargetClinic().getName() : null,
                answerRepository.countByQuestionIdAndHiddenFalse(q.getId()),
                q.getCreatedAt());
    }

    private QuestionDetail toDetail(Question q) {
        List<AnswerResponse> answers = answerRepository
                .findByQuestionIdAndHiddenFalseOrderByHelpfulCountDescCreatedAtAsc(q.getId())
                .stream().map(this::toAnswer).toList();
        return new QuestionDetail(
                q.getId(), q.getTitle(), q.getDescription(), q.getCategory(), q.getStatus(),
                q.getOwner().getId(), q.getOwner().getFullName(),
                q.getPet() != null ? PetResponse.from(q.getPet()) : null,
                q.getTargetClinic() != null ? q.getTargetClinic().getId() : null,
                q.getTargetClinic() != null ? q.getTargetClinic().getName() : null,
                q.getCreatedAt(), answers);
    }

    private AnswerResponse toAnswer(Answer a) {
        List<ReplyResponse> replies = replyRepository.findByAnswerIdOrderByCreatedAtAsc(a.getId())
                .stream().map(this::toReply).toList();
        return new AnswerResponse(
                a.getId(), a.getContent(),
                a.getAuthor().getId(), a.getAuthor().getFullName(), a.getAuthor().getStaffTitle(),
                a.getClinic().getId(), a.getClinic().getName(),
                a.getHelpfulCount(), a.getCreatedAt(), replies);
    }

    private ReplyResponse toReply(Reply r) {
        return new ReplyResponse(r.getId(), r.getContent(),
                r.getAuthor().getId(), r.getAuthor().getFullName(), r.getAuthor().getRole(), r.getAuthor().getStaffTitle(),
                r.getCreatedAt());
    }
}
