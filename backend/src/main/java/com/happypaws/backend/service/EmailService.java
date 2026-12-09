package com.happypaws.backend.service;

import jakarta.mail.internet.MimeMessage;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;
import org.springframework.web.util.HtmlUtils;

@Slf4j
@Service
@RequiredArgsConstructor
public class EmailService {

    private final JavaMailSender mailSender;

    @Value("${spring.mail.username:}")
    private String fromAddress;

    @Value("${app.mail.from-name:Happy Paws}")
    private String fromName;

    @Value("${app.frontend-url}")
    private String frontendUrl;

    @Value("${app.admin.email}")
    private String adminEmail;

    @Async
    public void sendClinicRequestReceived(String to, String name, String clinicName) {
        send(to, "We received your clinic registration request",
                "Hi " + esc(name) + ",",
                "Thank you for registering <b>" + esc(clinicName) + "</b> with Happy Paws. "
                        + "Our team will review your details and email you once a decision has been made.",
                null, null);
    }

    @Async
    public void sendNewClinicRequestToAdmin(String clinicName, String district) {
        send(adminEmail, "New clinic request: " + clinicName,
                "Hello Admin,",
                "<b>" + esc(clinicName) + "</b> (" + esc(district) + ") has sent a registration request.",
                "Review requests", frontendUrl + "/admin/clinic-requests");
    }

    @Async
    public void sendClinicApproved(String to, String name, String clinicName, String note) {
        String body = "Good news! <b>" + esc(clinicName) + "</b> has been approved. "
                + "You can now log in, add your vets as staff and start answering pet owners.";
        if (note != null && !note.isBlank()) body += "<br><br><i>Note from the admin:</i> " + esc(note);
        send(to, "Your clinic has been approved", "Hi " + esc(name) + ",", body,
                "Log in", frontendUrl + "/login");
    }

    @Async
    public void sendClinicRejected(String to, String name, String clinicName, String reason) {
        send(to, "Update on your clinic registration", "Hi " + esc(name) + ",",
                "Unfortunately, we couldn't approve <b>" + esc(clinicName) + "</b> at this time.<br><br>"
                        + "<i>Reason:</i> " + esc(reason) + "<br><br>"
                        + "If you think this is a mistake, please contact us.",
                null, null);
    }

    @Async
    public void sendAnswerNotification(String to, String name, String questionTitle,
                                       String clinicName, Long questionId) {
        send(to, clinicName + " answered your question", "Hi " + esc(name) + ",",
                "<b>" + esc(clinicName) + "</b> has answered your question:<br>"
                        + "<i>“" + esc(questionTitle) + "”</i>",
                "View answer", frontendUrl + "/questions/" + questionId);
    }

    @Async
    public void sendStaffInvite(String to, String name, String joinedAs, String link) {
        send(to, "You've been added to Happy Paws", "Hi " + esc(name) + ",",
                "You've been added to Happy Paws as <b>" + esc(joinedAs) + "</b>. "
                        + "Click the button below to set your password. This link works for 48 hours.",
                "Set my password", link);
    }

    @Async
    public void sendPasswordReset(String to, String name, String link) {
        send(to, "Reset your Happy Paws password", "Hi " + esc(name) + ",",
                "We received a request to reset your password. This link works for 30 minutes. "
                        + "If you didn't ask for this, you can ignore this email.",
                "Reset password", link);
    }

    private void send(String to, String subject, String greeting, String bodyHtml,
                      String buttonText, String buttonUrl) {
        String html = template(greeting, bodyHtml, buttonText, buttonUrl);

        if (fromAddress == null || fromAddress.isBlank()) {
            log.info("[EMAIL not configured] To: {} | Subject: {} | Link: {}", to, subject, buttonUrl);
            return;
        }
        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, "UTF-8");
            helper.setFrom(fromAddress, fromName);
            helper.setTo(to);
            helper.setSubject(subject);
            helper.setText(html, true);
            mailSender.send(message);
            log.info("Email sent to {}: {}", to, subject);
        } catch (Exception e) {
            log.error("Failed to send email to {}: {}", to, e.getMessage());
        }
    }

    private String template(String greeting, String bodyHtml, String buttonText, String buttonUrl) {
        String button = (buttonText == null) ? "" :
                "<p style=\"margin:28px 0\"><a href=\"" + buttonUrl + "\" style=\"background:#008F83;color:#ffffff;"
                        + "padding:12px 22px;border-radius:10px;text-decoration:none;font-weight:bold\">"
                        + buttonText + "</a></p>";
        return """
            <div style="font-family:Arial,sans-serif;background:#F7FCFC;padding:24px">
              <div style="max-width:560px;margin:0 auto;background:#ffffff;border-radius:14px;overflow:hidden;border:1px solid #DCE7E9">
                <div style="background:#006D68;color:#ffffff;padding:18px 24px;font-size:20px;font-weight:bold">Happy Paws</div>
                <div style="padding:24px;color:#142536;font-size:15px;line-height:1.6">
                  <p>%s</p>
                  <p>%s</p>
                  %s
                  <p style="color:#5B6B7A;font-size:13px">— The Happy Paws team</p>
                </div>
              </div>
            </div>
            """.formatted(greeting, bodyHtml, button);
    }

    private String esc(String s) {
        return s == null ? "" : HtmlUtils.htmlEscape(s);
    }
}
