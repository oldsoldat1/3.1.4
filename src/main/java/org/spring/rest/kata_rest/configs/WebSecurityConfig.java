package org.spring.rest.kata_rest.configs;


import org.spring.rest.kata_rest.services.UserServices;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.annotation.authentication.builders.AuthenticationManagerBuilder;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.annotation.web.configuration.WebSecurityConfigurerAdapter;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.util.matcher.AntPathRequestMatcher;

import javax.servlet.http.HttpServletResponse;

@Configuration
@EnableWebSecurity
public class WebSecurityConfig extends WebSecurityConfigurerAdapter {

    private final UserServices userServices;
    private final SuccessUserHandler successUserHandler;

    @Autowired
    public WebSecurityConfig(UserServices userServices, SuccessUserHandler successUserHandler) {
        this.userServices = userServices;
        this.successUserHandler = successUserHandler;
    }

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }


    @Override
    protected void configure(HttpSecurity http) throws Exception {
        http
                .csrf().disable()
                .authorizeRequests()
                // Разрешаем доступ к статическим ресурсам
                .antMatchers("/css/**", "/js/**", "/icons/**", "/pages/**").permitAll()
                // Страница логина
                .antMatchers("/login").permitAll()
                // REST endpoints
                .antMatchers(HttpMethod.GET, "/api/admin/users/**").hasAuthority("ADMIN")
                .antMatchers(HttpMethod.POST, "/api/admin/users/**").hasAuthority("ADMIN")
                .antMatchers(HttpMethod.PUT, "/api/admin/users/**").hasAuthority("ADMIN")
                .antMatchers(HttpMethod.DELETE, "/api/admin/users/**").hasAuthority("ADMIN")
                .antMatchers(HttpMethod.GET, "/api/user").hasAnyAuthority("USER", "ADMIN")
                .antMatchers("/api/**").authenticated()
                // Статическая страница admin-panel - доступна для всех аутентифицированных
                .antMatchers("/admin-panel").authenticated()
                .anyRequest().authenticated()
                .and()
                .formLogin()
                .loginPage("/login")
                .loginProcessingUrl("/login")
                .successHandler(successUserHandler)  // Теперь будет редирект
                .failureUrl("/login?error=true")
                .permitAll()
                .and()
                .logout()
                .logoutRequestMatcher(new AntPathRequestMatcher("/logout"))
                .logoutSuccessUrl("/login?logout")
                .permitAll();
    }

    @Override
    protected void configure(AuthenticationManagerBuilder auth) throws Exception {
        auth.userDetailsService(userServices).passwordEncoder(passwordEncoder());
    }
}