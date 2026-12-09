package com.happypaws.backend.security;

import com.happypaws.backend.repository.ConversationRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.messaging.Message;
import org.springframework.messaging.MessageChannel;
import org.springframework.messaging.MessagingException;
import org.springframework.messaging.simp.stomp.StompCommand;
import org.springframework.messaging.simp.stomp.StompHeaderAccessor;
import org.springframework.messaging.support.ChannelInterceptor;
import org.springframework.messaging.support.MessageHeaderAccessor;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.stereotype.Component;

import java.util.regex.Matcher;
import java.util.regex.Pattern;

@Component
@RequiredArgsConstructor
public class StompAuthInterceptor implements ChannelInterceptor {

    private static final Pattern CONVERSATION = Pattern.compile("^/topic/conversations/(\\d+)$");
    private static final Pattern USER_INBOX = Pattern.compile("^/topic/users/(\\d+)/inbox$");
    private static final Pattern CLINIC_INBOX = Pattern.compile("^/topic/clinics/(\\d+)/inbox$");

    private final JwtService jwtService;
    private final CustomUserDetailsService userDetailsService;
    private final ConversationRepository conversationRepository;

    @Override
    public Message<?> preSend(Message<?> message, MessageChannel channel) {
        StompHeaderAccessor acc = MessageHeaderAccessor.getAccessor(message, StompHeaderAccessor.class);
        if (acc == null || acc.getCommand() == null) return message;

        if (StompCommand.CONNECT.equals(acc.getCommand())) {
            String header = acc.getFirstNativeHeader("Authorization");
            if (header == null || !header.startsWith("Bearer ")) throw new MessagingException("Missing token");
            String email = jwtService.extractEmail(header.substring(7));
            if (email == null) throw new MessagingException("Invalid or expired token");
            AppUserPrincipal user = (AppUserPrincipal) userDetailsService.loadUserByUsername(email);
            if (!user.isEnabled()) throw new MessagingException("Account disabled");
            acc.setUser(new UsernamePasswordAuthenticationToken(user, null, user.getAuthorities()));
        }

        if (StompCommand.SUBSCRIBE.equals(acc.getCommand())) {
            AppUserPrincipal user = principal(acc);
            if (user == null || !canSubscribe(acc.getDestination(), user)) {
                throw new MessagingException("Not allowed to subscribe to " + acc.getDestination());
            }
        }
        return message;
    }

    private AppUserPrincipal principal(StompHeaderAccessor acc) {
        if (acc.getUser() instanceof UsernamePasswordAuthenticationToken t
                && t.getPrincipal() instanceof AppUserPrincipal p) {
            return p;
        }
        return null;
    }

    private boolean canSubscribe(String destination, AppUserPrincipal user) {
        if (destination == null) return false;

        Matcher m = CONVERSATION.matcher(destination);
        if (m.matches()) {
            Long id = Long.valueOf(m.group(1));
            return conversationRepository.findById(id)
                    .map(c -> c.getOwner().getId().equals(user.getId())
                            || (user.getClinicId() != null && user.getClinicId().equals(c.getClinic().getId())))
                    .orElse(false);
        }

        m = USER_INBOX.matcher(destination);
        if (m.matches()) return Long.valueOf(m.group(1)).equals(user.getId());

        m = CLINIC_INBOX.matcher(destination);
        if (m.matches()) return user.getClinicId() != null && Long.valueOf(m.group(1)).equals(user.getClinicId());

        return false;
    }
}
