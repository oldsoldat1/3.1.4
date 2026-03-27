package org.spring.rest.kata_rest.controller;


import org.spring.rest.kata_rest.entity.User;
import org.spring.rest.kata_rest.services.UserServices;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api")
public class UserRestController {

    private final UserServices userServices;
    private final PasswordEncoder passwordEncoder;
    public UserRestController(UserServices userServices, PasswordEncoder passwordEncoder) {
        this.userServices = userServices;
        this.passwordEncoder = passwordEncoder;
    }

    @GetMapping("/admin/users")
    public ResponseEntity<List<User>> getAllUsers(){
        List<User> users = userServices.getAllUsers();
        return ResponseEntity.ok(users);
    }

    @GetMapping("admin/users/{id}")
    public ResponseEntity<User> getUserById(@PathVariable int id) {
        User user = userServices.getUser(id);
        if (user == null) {
            return ResponseEntity.notFound().build();
        }
        return ResponseEntity.ok(user);
    }

    @PostMapping("admin/users")
    public ResponseEntity<?> createUser(@RequestBody User user) {
        try {
            if (userServices.findByEmail(user.getEmail()) != null) {
                return ResponseEntity.badRequest()
                        .body(Map.of("error", "Email already exists"));
            }

            if (user.getPassword() !=null && !user.getPassword().isEmpty()) {
                user.setPassword(passwordEncoder.encode(user.getPassword()));
            }
            userServices.addUser(user);
            return ResponseEntity.status(HttpStatus.CREATED).body(user);

        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(Map.of("error", e.getMessage()));
        }

    }

    @PostMapping("admin/users/{id}")
    public ResponseEntity<?> updateUser (@PathVariable int id, @RequestBody User user) {
        try {
            User existingUser = userServices.getUser(id);
            if (existingUser == null) {
                return ResponseEntity.notFound().build();
            }

            User userWithSameEmail = userServices.findByEmail(user.getEmail());
            if (userWithSameEmail !=null && userWithSameEmail.getId() != id) {
                return ResponseEntity.badRequest()
                        .body(Map.of("error", "Email already exists"));
            }

            user.setId(id);
            if (user.getPassword() != null && !user.getPassword().isEmpty()) {
                user.setPassword(passwordEncoder.encode(user.getPassword()));
            } else {
                user.setPassword(existingUser.getPassword());
            }

            userServices.updateUser(user);
            return ResponseEntity.ok(user);
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(Map.of("error", e.getMessage()));
        }
    }

    @DeleteMapping("/user")
    public ResponseEntity<?> deleteUser(@PathVariable int id) {
        try {
            User user = userServices.getUser(id);
            if (user == null) {
                return ResponseEntity.notFound().build();
            }
            userServices.removeUser(id);
            return ResponseEntity.ok(Map.of("message", "User deleted successfully"));

        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(Map.of("error", e.getMessage()));
        }
    }

    @GetMapping("/user")
    public ResponseEntity<User> getCurrentUser(@AuthenticationPrincipal User user) {
        if (user == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }

        User currentUser = userServices.findByEmail(user.getUsername());
        return ResponseEntity.ok(currentUser);
    }
}
