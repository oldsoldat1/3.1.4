package org.spring.rest.kata_rest.controller;

import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;

@Controller
public class PageController {

    @GetMapping("/admin-panel")
    public String adminPanel() {
        return "forward:/pages/admin.html";
    }
}
