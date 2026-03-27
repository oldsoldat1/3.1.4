package org.spring.rest.kata_rest.controller;


import org.spring.rest.kata_rest.services.UserServices;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api")
public class UserRestController {

    private final UserServices userServices;
    private final PasswordEncoder passwordEncoder;
    public UserRestController(UserServices userServices, PasswordEncoder passwordEncoder) {
        this.userServices = userServices;
        this.passwordEncoder = passwordEncoder;
    }


}
