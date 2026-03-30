package org.spring.rest.kata_rest.dao;

import org.spring.rest.kata_rest.entity.Role;
import org.spring.rest.kata_rest.entity.User;

import java.util.List;

public interface UserDao {

    void addUser(User user);

    void updateUser(User user);

    void removeUser(int id);

    User getUser(int id);

    List<User> getAllUsers();

    User findByEmail(String email);

    Role findRoleByName(String name);

}

