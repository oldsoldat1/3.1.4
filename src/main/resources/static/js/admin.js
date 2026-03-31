
//загрузка страницы
$(document).ready(function() {
    console.log("Admin page loaded - fetching user data...");

    loadCurrentUser();      //загрузка пользователей
    setupEventHandlers();   //обработчик событий
});

//загрузка текущего пользователя
function loadCurrentUser() {
    fetch('/api/user', {
        method: 'GET',
        credentials: 'include',     //отправка cookies
        headers: {
            'Content-Type': 'application/json'
        }
    })
        .then(response => {
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            return response.json();
        })
        .then(user => {
            console.log("User data received:", user);
            displayUserInfo(user);              //показываем пользователя в NavBar
            manageVisibilityByRoles(user);      //показываем/скрываем вкладки

            // После определения ролей, загружаем соответствующие данные
            const isAdmin = user.roles && user.roles.some(role => role.name === 'ADMIN');
            if (isAdmin) {
                // Если админ, загружаем список пользователей
                setTimeout(() => {
                    loadAllUsers();
                }, 200);
            } else {
                // Если обычный пользователь, загружаем его данные
                setTimeout(() => {
                    loadCurrentUserInfo();
                }, 200);
            }
        })
        .catch(error => {
            console.error('Error loading user:', error);
            const rolesSpan = document.getElementById('currentUserRoles');
            if (rolesSpan) {
                rolesSpan.textContent = 'Error loading user data';
            }
        });
}
//показываем пользователя в навбаре
function displayUserInfo(user) {
    const usernameSpan = document.getElementById('currentUsername');
    if (usernameSpan) {
        usernameSpan.textContent = user.email || user.username;
    }

    const rolesSpan = document.getElementById('currentUserRoles');
    if (rolesSpan) {
        if (user.roles && user.roles.length > 0) {
            const roleNames = user.roles.map(role => role.name).join(', ');
            rolesSpan.textContent = roleNames;
        } else {
            rolesSpan.textContent = 'No roles';
        }
    }

    window.currentUser = user;

    console.log('User displayed:', {
        email: user.email,
        roles: user.roles.map(r => r.name),
        firstName: user.firstNameUser,
        lastName: user.secondNameUser
    });
}
//управление видимостью
function manageVisibilityByRoles(user) {
    const isAdmin = user.roles && user.roles.some(role => role.name === 'ADMIN');

    console.log("Is Admin:", isAdmin);

    const adminOnlyElements = document.querySelectorAll('.admin-only');

    if (isAdmin) {
        // Показываем все admin-only элементы
        adminOnlyElements.forEach(element => {
            element.style.display = '';
        });

        // Активируем боковую вкладку Admin
        const adminTab = document.getElementById('list-admin-list');
        const adminPanel = document.getElementById('list-admin');

        if (adminTab && adminPanel) {
            // Деактивируем все боковые вкладки и панели
            $('.list-group-item').removeClass('active');
            $('.tab-pane').removeClass('show active');

            // Активируем вкладку Admin
            adminTab.classList.add('active');
            adminPanel.classList.add('show', 'active');

            // Активируем внутреннюю вкладку "User tables" по умолчанию
            const homeTab = document.getElementById('home-tab');
            const homePane = document.getElementById('home');
            const profileTab = document.getElementById('profile-tab');
            const profilePane = document.getElementById('profile');

            if (homeTab && homePane) {
                homeTab.classList.add('active');
                homePane.classList.add('show', 'active');
            }
            if (profileTab && profilePane) {
                profileTab.classList.remove('active');
                profilePane.classList.remove('show', 'active');
            }

            console.log("Activated Admin panel with User tables tab");
        }

    } else {
        // Скрываем все admin-only элементы
        adminOnlyElements.forEach(element => {
            element.style.display = 'none';
        });

        // Активируем боковую вкладку User
        const userTab = document.getElementById('list-user-list');
        const userPanel = document.getElementById('list-user');

        if (userTab && userPanel) {
            // Деактивируем все боковые вкладки и панели
            $('.list-group-item').removeClass('active');
            $('.tab-pane').removeClass('show active');

            // Активируем вкладку User
            userTab.classList.add('active');
            userPanel.classList.add('show', 'active');

            console.log("Activated User panel");
        }
    }
}

// Обработка переключения боковых вкладок
function setupTabHandlers() {
    // Обработка кликов по боковым вкладкам
    $('.list-group-item').on('click', function(e) {
        e.preventDefault();

        const targetId = $(this).attr('href');
        const targetPanel = $(targetId);

        if (targetPanel.length) {
            // Деактивируем все вкладки и панели
            $('.list-group-item').removeClass('active');
            $('.tab-pane').removeClass('show active');

            // Активируем текущую вкладку и панель
            $(this).addClass('active');
            targetPanel.addClass('show active');

            // Если переключились на панель Admin, активируем внутреннюю вкладку "User tables"
            if (targetId === '#list-admin') {
                const homeTab = document.getElementById('home-tab');
                const homePane = document.getElementById('home');
                const profileTab = document.getElementById('profile-tab');
                const profilePane = document.getElementById('profile');

                if (homeTab && homePane) {
                    homeTab.classList.add('active');
                    homePane.classList.add('show', 'active');
                }
                if (profileTab && profilePane) {
                    profileTab.classList.remove('active');
                    profilePane.classList.remove('show', 'active');
                }

                // Загружаем список пользователей
                loadAllUsers();
            }

            // Если переключились на панель User, загружаем данные текущего пользователя
            if (targetId === '#list-user') {
                loadCurrentUserInfo();
            }

            // Сохраняем активную вкладку
            localStorage.setItem('activeTab', targetId);
        }
    });
}

function loadAllUsers() {
    // Проверяем, есть ли права администратора
    if (!window.currentUser || !window.currentUser.roles.some(role => role.name === 'ADMIN')) {
        console.log("User is not ADMIN, skipping loadAllUsers");
        return;
    }

    console.log("Loading all users...");

    fetch('/api/admin/users', {
        method: 'GET',
        credentials: 'include',
        headers: {
            'Content-Type': 'application/json'
        }
    })
        .then(response => {
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            return response.json();
        })
        .then(users => {
            console.log("Users loaded:", users.length);
            displayUsersTable(users);
        })
        .catch(error => {
            console.error('Error loading users:', error);
            const tableBody = document.getElementById('usersTableBody');
            if (tableBody) {
                tableBody.innerHTML = '<tr><td colspan="9" class="text-center text-danger">Error loading users</td></tr>';
            }
        });
}

function displayUsersTable(users) {
    console.log("=== displayUsersTable START ===");
    console.log("users received:", users);
    console.log("users length:", users ? users.length : 0);

    const tableBody = document.getElementById('usersTableBody');
    console.log("tableBody element:", tableBody);

    if (!tableBody) {
        console.error("❌ usersTableBody not found in DOM!");
        // Проверяем, есть ли элемент с другим id
        const alternative = document.querySelector('tbody');
        console.log("Alternative tbody found:", alternative);
        if (alternative) {
            console.log("Alternative tbody id:", alternative.id);
        }
        return;
    }

    console.log("✅ tableBody found, id:", tableBody.id);

    if (!users || users.length === 0) {
        console.log("No users to display");
        tableBody.innerHTML = 'tr<td colspan="9" class="text-center">No users found</td></tr>';
        return;
    }

    // Очищаем таблицу
    tableBody.innerHTML = '';
    console.log("Table cleared");

    // Заполняем таблицу данными
    users.forEach((user, index) => {
        console.log(`Processing user ${index + 1}:`, user);

        const firstName = user.firstNameUser || user.firstName || '';
        const lastName = user.secondNameUser || user.lastName || '';
        const phone = user.phoneNumberUser || user.phoneNumber || '';

        let roleNames = '';
        if (user.roles && Array.isArray(user.roles)) {
            roleNames = user.roles.map(r => r.name).join(', ');
        } else if (user.authorities && Array.isArray(user.authorities)) {
            roleNames = user.authorities.map(a => a.authority).join(', ');
        }

        console.log(`User ${index + 1} - firstName: ${firstName}, lastName: ${lastName}, roles: ${roleNames}`);

        const row = document.createElement('tr');
        row.innerHTML = `
            <th scope="row">${user.id}</th>
            <td>${escapeHtml(firstName)}</td>
            <td>${escapeHtml(lastName)}</td>
            <td>${escapeHtml(user.email)}</td>
            <td>${escapeHtml(phone)}</td>
            <td>${user.age || ''}</td>
            <td>${escapeHtml(roleNames)}</td>
            <td>
                <button class="btn btn-sm btn-info edit-btn" 
                        data-user-id="${user.id}"
                        data-email="${escapeHtml(user.email)}"
                        data-firstname="${escapeHtml(firstName)}"
                        data-lastname="${escapeHtml(lastName)}"
                        data-phone="${escapeHtml(phone)}"
                        data-age="${user.age}"
                        data-roles='${JSON.stringify(user.roles || user.authorities)}'
                        data-toggle="modal" 
                        data-target="#editUserModal">
                    Edit
                </button>
            </td>
            <td>
                <button class="btn btn-sm btn-danger delete-btn" 
                        data-user-id="${user.id}"
                        data-email="${escapeHtml(user.email)}"
                        data-firstname="${escapeHtml(firstName)}"
                        data-lastname="${escapeHtml(lastName)}"
                        data-phone="${escapeHtml(phone)}"
                        data-age="${user.age}"
                        data-roles='${JSON.stringify(user.roles || user.authorities)}'
                        data-toggle="modal" 
                        data-target="#deleteUserModal">
                    Delete
                </button>
            </td>
        `;

        tableBody.appendChild(row);
        console.log(`User ${index + 1} added to table`);
    });

    console.log(`✅ Table populated with ${users.length} users`);
    console.log("Table HTML after population:", tableBody.innerHTML.substring(0, 500));

    attachButtonHandlers();
    console.log("=== displayUsersTable END ===");
}

function loadCurrentUserInfo() {
    console.log("Loading current user info for User panel...");

    fetch('/api/user', {
        method: 'GET',
        credentials: 'include',
        headers: {
            'Content-Type': 'application/json'
        }
    })
        .then(response => {
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            return response.json();
        })
        .then(user => {
            console.log("Current user info loaded:", user);
            displayCurrentUserTable(user);
        })
        .catch(error => {
            console.error('Error loading current user info:', error);
            const tableBody = document.getElementById('currentUserTableBody');
            if (tableBody) {
                tableBody.innerHTML = 'tr<td colspan="7" class="text-center text-danger">Error loading user data</td></tr>';
            }
        });
}

function displayCurrentUserTable(user) {
    console.log("=== displayCurrentUserTable START ===");
    console.log("User data:", user);

    const tableBody = document.getElementById('currentUserTableBody');
    console.log("Table body element:", tableBody);

    if (!tableBody) {
        console.error("currentUserTableBody not found!");
        return;
    }

    if (!user) {
        console.log("No user data to display");
        tableBody.innerHTML = 'tr<td colspan="7" class="text-center">No user data</td></tr>';
        return;
    }

    // Определяем правильные поля
    let roleNames = '';
    if (user.roles && Array.isArray(user.roles)) {
        roleNames = user.roles.map(role => role.name).join(', ');
        console.log("Roles from user.roles:", roleNames);
    } else if (user.authorities && Array.isArray(user.authorities)) {
        roleNames = user.authorities.map(a => a.authority).join(', ');
        console.log("Roles from user.authorities:", roleNames);
    }

    const firstName = user.firstNameUser || user.firstName || '';
    const lastName = user.secondNameUser || user.lastName || '';
    const phone = user.phoneNumberUser || user.phoneNumber || '';

    console.log(`User info: id=${user.id}, firstName=${firstName}, lastName=${lastName}, email=${user.email}, phone=${phone}, age=${user.age}, roles=${roleNames}`);

    // Создаем HTML для таблицы
    const rowHtml = `
        <tr>
            <td>${user.id || ''}</td>
            <td>${escapeHtml(firstName)}</td>
            <td>${escapeHtml(lastName)}</td>
            <td>${escapeHtml(user.email || '')}</td>
            <td>${escapeHtml(phone)}</td>
            <td>${user.age || ''}</td>
            <td>${escapeHtml(roleNames)}</td>
        </tr>
    `;

    tableBody.innerHTML = rowHtml;
    console.log("Table updated:", rowHtml);
    console.log("=== displayCurrentUserTable END ===");
}

function escapeHtml(str) {
    if (!str) return '';
    return str
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

function attachButtonHandlers() {
    $('.edit-btn').off('click').on('click', function() {
        $('#editUserId').val($(this).data('user-id'));
        $('#displayUserId').val($(this).data('user-id'));
        $('#editEmail').val($(this).data('email'));
        $('#editFirstNameUser').val($(this).data('firstname'));
        $('#editSecondNameUser').val($(this).data('lastname'));
        $('#editPhoneNumberUser').val($(this).data('phone'));
        $('#editAge').val($(this).data('age'));
        $('#editPassword').val('');

        $('#editRoleAdmin').prop('checked', false);
        $('#editRoleUser').prop('checked', false);

        var roles = $(this).data('roles');
        if (roles) {
            if (Array.isArray(roles)) {
                roles.forEach(role => {
                    if (role.name === 'ADMIN') $('#editRoleAdmin').prop('checked', true);
                    if (role.name === 'USER') $('#editRoleUser').prop('checked', true);
                });
            }
        }
    });

    $('.delete-btn').off('click').on('click', function() {
        var userId = $(this).data('user-id');
        $('#deleteUserId').val(userId);
        $('#deleteDisplayUserId').val(userId);
        $('#deleteEmail').val($(this).data('email'));
        $('#deleteFirstName').val($(this).data('firstname'));
        $('#deleteLastName').val($(this).data('lastname'));
        $('#deletePhone').val($(this).data('phone'));
        $('#deleteAge').val($(this).data('age'));

        var roles = $(this).data('roles');
        var rolesStr = '';
        if (roles && Array.isArray(roles)) {
            rolesStr = roles.map(role => role.name).join(', ');
        }
        $('#deleteRoles').val(rolesStr);
    });

    // Обновляем ссылку удаления
    $('#confirmDeleteBtn').off('click').on('click', function(e) {
        e.preventDefault();
        const userId = $('#deleteUserId').val();
        if (userId) {
            deleteUser(userId);
        }
    });
}

function setupEventHandlers() {
    const logoutForm = document.getElementById('logoutForm');
    if (logoutForm) {
        logoutForm.addEventListener('submit', function(e) {
            e.preventDefault();
            logout();
        });
    }

    // Настраиваем обработку боковых вкладок
    setupTabHandlers();

    // Обработка формы добавления пользователя
    const addUserForm = document.getElementById('addUserForm');
    if (addUserForm) {
        addUserForm.addEventListener('submit', function(e) {
            e.preventDefault();
            createUser();
        });
    }

    // Обработка формы редактирования пользователя
    const editUserForm = document.getElementById('editUserForm');
    if (editUserForm) {
        editUserForm.addEventListener('submit', function(e) {
            e.preventDefault();
            updateUser();
        });
    }
}

function logout() {
    fetch('/logout', {
        method: 'POST',
        credentials: 'include',
        headers: {
            'Content-Type': 'application/x-www-form-urlencoded'
        }
    })
        .then(() => {
            window.location.href = '/login';
        })
        .catch(error => {
            console.error('Logout error:', error);
            window.location.href = '/login';
        });
}

// Функции для CRUD операций
function createUser() {
    console.log("Creating new user...");

    // Собираем данные из формы
    const firstName = document.getElementById('firstNameUser').value;
    const lastName = document.getElementById('secondNameUser').value;
    const age = document.getElementById('age').value;
    const email = document.getElementById('email').value;
    const phone = document.getElementById('phoneNumberUser').value;
    const password = document.getElementById('password').value;

    // Собираем выбранные роли
    const roles = [];
    if (document.getElementById('roleAdmin').checked) {
        roles.push({id: 39, name: 'ADMIN'}); // Замените 39 на реальный id роли ADMIN
    }
    if (document.getElementById('roleUser').checked) {
        roles.push({id: 40, name: 'USER'}); // Замените 40 на реальный id роли USER
    }

    // Формируем объект пользователя
    const newUser = {
        firstNameUser: firstName,
        secondNameUser: lastName,
        age: parseInt(age),
        email: email,
        phoneNumberUser: phone,
        password: password,
        roles: roles
    };

    console.log("Sending user data:", newUser);

    // Отправляем POST запрос
    fetch('/api/admin/users', {
        method: 'POST',
        credentials: 'include',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(newUser)
    })
        .then(response => {
            if (!response.ok) {
                return response.json().then(err => {
                    throw new Error(err.error || 'Failed to create user');
                });
            }
            return response.json();
        })
        .then(user => {
            console.log("User created successfully:", user);

            // Показываем сообщение об успехе
            alert('User created successfully!');

            // Очищаем форму
            document.getElementById('addUserForm').reset();
            document.getElementById('roleUser').checked = true; // USER по умолчанию

            // Обновляем таблицу пользователей
            loadAllUsers();
        })
        .catch(error => {
            console.error('Error creating user:', error);
            alert('Error creating user: ' + error.message);
        });
}

function updateUser() {
    console.log("Updating user...");

    // Получаем ID пользователя из скрытого поля
    const userId = document.getElementById('editUserId').value;

    // Собираем данные из модального окна
    const firstName = document.getElementById('editFirstNameUser').value;
    const lastName = document.getElementById('editSecondNameUser').value;
    const age = document.getElementById('editAge').value;
    const email = document.getElementById('editEmail').value;
    const phone = document.getElementById('editPhoneNumberUser').value;
    const password = document.getElementById('editPassword').value;

    // Собираем выбранные роли - передаем только имена (как при создании)
    const roles = [];
    if (document.getElementById('editRoleAdmin').checked) {
        roles.push({name: 'ADMIN'});
    }
    if (document.getElementById('editRoleUser').checked) {
        roles.push({name: 'USER'});
    }

    // Формируем объект для обновления
    const updatedUser = {
        id: parseInt(userId),
        firstNameUser: firstName,
        secondNameUser: lastName,
        age: parseInt(age),
        email: email,
        phoneNumberUser: phone,
        roles: roles  // Передаем только имена ролей
    };

    // Добавляем пароль только если он был введен
    if (password && password.trim() !== '') {
        updatedUser.password = password;
    }

    console.log("Sending update data:", updatedUser);

    // Отправляем PUT запрос
    fetch(`/api/admin/users/${userId}`, {
        method: 'PUT',
        credentials: 'include',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(updatedUser)
    })
        .then(response => {
            if (!response.ok) {
                return response.json().then(err => {
                    throw new Error(err.error || 'Failed to update user');
                });
            }
            return response.json();
        })
        .then(user => {
            console.log("User updated successfully:", user);

            // Закрываем модальное окно
            $('#editUserModal').modal('hide');

            // Показываем сообщение об успехе
            alert('User updated successfully!');

            // Обновляем таблицу пользователей
            loadAllUsers();

            // Если обновили текущего пользователя, обновляем его данные
            if (window.currentUser && window.currentUser.id === user.id) {
                loadCurrentUser();
            }
        })
        .catch(error => {
            console.error('Error updating user:', error);
            alert('Error updating user: ' + error.message);
        });
}

function deleteUser(userId) {
    console.log("Deleting user with id:", userId);

    // Проверяем, не пытаемся ли удалить сами себя
    if (window.currentUser && window.currentUser.id === parseInt(userId)) {
        alert("You cannot delete your own account!");
        $('#deleteUserModal').modal('hide');
        return;
    }

    fetch(`/api/admin/users/${userId}`, {
        method: 'DELETE',
        credentials: 'include',
        headers: {
            'Content-Type': 'application/json'
        }
    })
        .then(response => {
            if (!response.ok) {
                return response.json().then(err => {
                    throw new Error(err.error || 'Failed to delete user');
                });
            }
            return response.json();
        })
        .then(result => {
            console.log("User deleted successfully:", result);

            // Закрываем модальное окно
            $('#deleteUserModal').modal('hide');

            // Показываем сообщение об успехе
            alert('User deleted successfully!');

            // Обновляем таблицу пользователей
            loadAllUsers();
        })
        .catch(error => {
            console.error('Error deleting user:', error);
            alert('Error deleting user: ' + error.message);
        });
}
// В admin.js добавьте функцию обработки логина
function handleLogin(email, password) {
    fetch('/login', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: new URLSearchParams({
            'username': email,
            'password': password
        }),
        credentials: 'include'
    })
        .then(response => {
            if (response.ok) {
                return response.json();
            }
            throw new Error('Login failed');
        })
        .then(data => {
            if (data.authenticated && data.redirectUrl) {
                window.location.href = data.redirectUrl;
            }
        })
        .catch(error => {
            console.error('Login error:', error);
            alert('Login failed');
        });
}