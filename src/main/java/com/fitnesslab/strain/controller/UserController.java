package com.fitnesslab.strain.controller;

import com.fitnesslab.strain.model.dtos.requests.AuthRequest;
import com.fitnesslab.strain.model.dtos.requests.ChangePasswordDto;
import com.fitnesslab.strain.model.dtos.requests.RegisterRequest;
import com.fitnesslab.strain.model.dtos.requests.UpdateProfileRequest;
import com.fitnesslab.strain.model.dtos.responses.RoutineDto;
import com.fitnesslab.strain.model.dtos.responses.UserProfileDto;
import com.fitnesslab.strain.model.entity.Routine;
import com.fitnesslab.strain.model.entity.User;
import com.fitnesslab.strain.model.mapper.ApiDtoMapper;
import com.fitnesslab.strain.security.JwtConfig;
import com.fitnesslab.strain.security.JwtUtils;
import com.fitnesslab.strain.service.UserService;
import io.swagger.v3.oas.annotations.Operation;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.*;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.util.List;

@RestController
@RequiredArgsConstructor
public class UserController {
    private final UserService userService;
    private final JwtConfig jwtConfig;
    private final JwtUtils jwtUtils;
    private final PasswordEncoder encoder;
    private final ApiDtoMapper dtoMapper;

    @Value("${app.cookie.secure:true}")
    private boolean cookieSecure;

    @Value("${app.cookie.same-site:None}")
    private String cookieSameSite;

    @GetMapping("/me")
    public ResponseEntity<String> me(Principal principal){
        if(principal == null){
            return ResponseEntity.badRequest().body("Not logged in");
        }

        return ResponseEntity.ok("Logged in as " + principal.getName());
    }

    @PostMapping("/update-profile")
    public ResponseEntity<String> updateProfile(@Valid @ModelAttribute UpdateProfileRequest request, Principal principal){
        userService.updateUserProfile(request, principal);
        return ResponseEntity.ok("Success");
    }

    @GetMapping("/routines")
    @Operation(summary = "Retrieves user's routines")
    public ResponseEntity<List<RoutineDto>> getRoutines(Principal principal){
        User user = userService.getUserByEmail(principal.getName());
        List<Routine> routines = user.getRoutines();
        return ResponseEntity.ok(routines == null ? List.of() : routines.stream().map(dtoMapper::toDto).toList());
    }

    @PostMapping("/register")
    @Operation(summary = "Registers user")
    public ResponseEntity<List<String>> registerUser(@Valid @RequestBody RegisterRequest user, HttpServletResponse response){
        List<String> status = userService.register(user);
        if(status.size() == 1 && jwtUtils.isJWT(status.getFirst())){
            String token = status.getFirst();
            ResponseCookie cookie = ResponseCookie.from("token",token)
                    .httpOnly(true)
                    .secure(cookieSecure)
                    .sameSite(cookieSameSite)
                    .path("/")
                    .maxAge(jwtConfig.getExpiration())
                    .build();
            response.addHeader(HttpHeaders.SET_COOKIE,cookie.toString());
            return ResponseEntity.status(201).body(List.of("token",token));
        }

        return ResponseEntity.badRequest().body(status);
    }

    @PostMapping("/login")
    public ResponseEntity<String> loginUser(@Valid @RequestBody AuthRequest user, HttpServletResponse response){
        if(userService.existsByEmail(user.getEmail())) {
            String token = userService.login(user);
            if(token.equals("Password is wrong.")) {
                return ResponseEntity.badRequest().body(token);
            }

            ResponseCookie cookie = ResponseCookie.from("token",token)
                    .httpOnly(true)
                    .secure(cookieSecure)
                    .sameSite(cookieSameSite)
                    .path("/")
                    .maxAge(jwtConfig.getExpiration())
                    .build();
            response.addHeader(HttpHeaders.SET_COOKIE,cookie.toString());
            return ResponseEntity.ok(token);
        }

        return ResponseEntity.badRequest().body("Email is wrong.");
    }

    @GetMapping("/my-details")
    public ResponseEntity<UserProfileDto> myDetails(Principal principal){
        if(principal == null){
            return ResponseEntity.badRequest().body(null);
        }
        return ResponseEntity.ok(dtoMapper.toDto(userService.getUserByEmail(principal.getName())));
    }

    @DeleteMapping("/profile-picture")
    public ResponseEntity<UserProfileDto> deleteProfilePicture(Principal principal){
        if(principal == null){
            return ResponseEntity.badRequest().body(null);
        }
        userService.deleteProfilePictureByEmail(principal.getName());
        return ResponseEntity.ok(dtoMapper.toDto(userService.getUserByEmail(principal.getName())));
    }


    @PostMapping("/change-password")
    public ResponseEntity<String> changePassword(
            @Valid @RequestBody ChangePasswordDto request,
            Principal principal) {
        String email = principal.getName();
        User user = userService.getUserByEmail(email);
        String currentPassword = request.getCurrentPassword();
        String newPassword = request.getNewPassword();

        if (encoder.matches(currentPassword, user.getPassword())) {
            userService.changePassword(email, newPassword);
            return ResponseEntity.ok("Password changed successfully.");
        }

        return ResponseEntity.badRequest().body("The password you entered is incorrect.");
    }

    @DeleteMapping("/me")
    public ResponseEntity<Void> deleteUser(Principal principal){
        userService.deleteByEmail(principal.getName());
        return ResponseEntity.noContent().build();
    }
}
