# VEDS Prodtool - Vue.js + Spring Boot Architectuur

Dit project demonstreert hoe een Vue.js frontend en Spring Boot backend samenwerken om een volledige web applicatie te vormen voor de VEDS Prodtool.

## 🏗️ Architectuur Overzicht

```
┌─────────────────────────────────────────────────────────────────┐
│                        Frontend (Vue.js)                       │
│                         Poort: 5173                            │
├─────────────────────────────────────────────────────────────────┤
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐            │
│  │   Vue       │  │   API       │  │   HTTP      │            │
│  │ Componenten │──│   Service   │──│   Requests  │            │
│  │             │  │             │  │             │            │
│  └─────────────┘  └─────────────┘  └─────────────┘            │
└─────────────────────────────────────────────────────────────────┘
                                │
                                ▼
┌─────────────────────────────────────────────────────────────────┐
│                        Backend (Spring Boot)                   │
│                         Poort: 8155                            │
├─────────────────────────────────────────────────────────────────┤
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐            │
│  │   REST      │  │   Service   │  │   Data      │            │
│  │ Controllers │──│   Layer     │──│   Layer     │            │
│  │             │  │             │  │             │            │
│  └─────────────┘  └─────────────┘  └─────────────┘            │
└─────────────────────────────────────────────────────────────────┘
```

## 🚀 Hoe te starten

### 1. Backend starten
```bash
cd VEDS-Prodtool-Backend
./mvnw spring-boot:run
```
Backend draait op: **http://localhost:8155**

### 2. Frontend starten
```bash
cd VEDS-Prodtool-Frontend
npm run dev
```
Frontend draait op: **http://localhost:5173**

## 🔧 Backend (Spring Boot) - Hoe het werkt

### Controllers - De API Laag

Controllers zijn de "receptie" van je backend. Ze ontvangen HTTP requests en sturen responses terug.

#### Wat is een Controller?
```java
@RestController                    // ← Dit maakt het een REST controller
@RequestMapping("/api")          // ← Basis URL voor alle endpoints
public class TestController {

    @GetMapping("/test")          // ← GET request naar /api/test
    public Map<String, Object> testConnection() {
        // Logica hier
        return response;
    }
}
```

#### HTTP Methoden in Controllers:
- **@GetMapping** - Voor GET requests (data ophalen)
- **@PostMapping** - Voor POST requests (data versturen)
- **@PutMapping** - Voor PUT requests (data bijwerken)
- **@DeleteMapping** - Voor DELETE requests (data verwijderen)

#### Request Mapping:
```java
@RequestMapping("/api")           // Basis URL
public class UserController {
    
    @GetMapping("/users")         // Wordt: /api/users
    @GetMapping("/users/{id}")    // Wordt: /api/users/123
    @PostMapping("/users")        // Wordt: POST /api/users
}
```

#### Path Variables en Request Parameters:
```java
@GetMapping("/users/{id}")
public User getUser(@PathVariable Long id) {
    // id = 123 als URL /api/users/123 is
}

@GetMapping("/search")
public List<User> searchUsers(@RequestParam String name) {
    // name = "John" als URL /api/search?name=John is
}
```

### CORS Configuratie

CORS (Cross-Origin Resource Sharing) staat toe dat je frontend (poort 5173) communiceert met je backend (poort 8155).

#### Application Properties:
```properties
server.port=8155
spring.web.cors.allowed-origins=http://localhost:5173
spring.web.cors.allowed-methods=GET,POST,PUT,DELETE,OPTIONS
spring.web.cors.allowed-headers=*
spring.web.cors.allow-credentials=true
```

#### CORS Configuratie Klasse:
```java
@Configuration
public class CorsConfig implements WebMvcConfigurer {
    
    @Override
    public void addCorsMappings(CorsRegistry registry) {
        registry.addMapping("/**")                    // Alle endpoints
                .allowedOrigins("http://localhost:5173") // Frontend URL
                .allowedMethods("GET", "POST", "PUT", "DELETE")
                .allowedHeaders("*")
                .allowCredentials(true);
    }
}
```

## 🎨 Frontend (Vue.js) - Hoe het werkt

### Vue Componenten

Vue componenten zijn herbruikbare UI blokken die data kunnen tonen en interactie kunnen afhandelen.

#### Basis Vue Component Structuur:
```vue
<script setup>
// JavaScript logica hier
import { ref, onMounted } from 'vue'
import { apiService } from './services/api.js'

const data = ref([])  // Reactieve data
const loading = ref(false)

onMounted(() => {
    // Wordt uitgevoerd wanneer component geladen is
    loadData()
})
</script>

<template>
  <!-- HTML template hier -->
  <div>
    <h1>{{ data.title }}</h1>
    <button @click="loadData">Herlaad</button>
  </div>
</template>

<style scoped>
/* CSS styling hier */
</style>
```

### API Service - Communicatie met Backend

De API service is de "brug" tussen je frontend en backend.

#### API Service Structuur:
```javascript
const API_BASE_URL = 'http://localhost:8155/api'

export const apiService = {
    // GET request - data ophalen
    async getUsers() {
        try {
            const response = await fetch(`${API_BASE_URL}/users`)
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`)
            }
            return await response.json()
        } catch (error) {
            console.error('Error fetching users:', error)
            throw error
        }
    },

    // POST request - data versturen
    async createUser(userData) {
        try {
            const response = await fetch(`${API_BASE_URL}/users`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(userData)
            })
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`)
            }
            return await response.json()
        } catch (error) {
            console.error('Error creating user:', error)
            throw error
        }
    }
}
```

#### HTTP Methods in JavaScript:
- **GET**: Data ophalen
- **POST**: Nieuwe data versturen
- **PUT**: Bestaande data bijwerken
- **DELETE**: Data verwijderen

### Data Flow in Vue

#### 1. Component Mounted
```javascript
onMounted(() => {
    loadData()  // Laad data wanneer component geladen is
})
```

#### 2. API Call
```javascript
const loadData = async () => {
    try {
        loading.value = true
        const result = await apiService.getUsers()
        users.value = result
    } catch (error) {
        errorMessage.value = error.message
    } finally {
        loading.value = false
    }
}
```

#### 3. UI Update
```vue
<template>
    <div v-if="loading">Laden...</div>
    <div v-else-if="errorMessage">{{ errorMessage }}</div>
    <div v-else>
        <div v-for="user in users" :key="user.id">
            {{ user.name }}
        </div>
    </div>
</template>
```

## 🔄 Volledige Data Flow

### Stap 1: Frontend maakt API call
```javascript
// In Vue component
const result = await apiService.getUsers()
```

### Stap 2: HTTP Request naar Backend
```
GET http://localhost:8155/api/users
```

### Stap 3: Backend Controller ontvangt request
```java
@GetMapping("/users")
public List<User> getUsers() {
    // Verwerk request
    return userService.getAllUsers();
}
```

### Stap 4: Backend stuurt response
```json
[
    {"id": 1, "name": "John Doe"},
    {"id": 2, "name": "Jane Smith"}
]
```

### Stap 5: Frontend ontvangt response
```javascript
// Result wordt automatisch geparsed van JSON naar JavaScript object
console.log(result) // [{id: 1, name: "John Doe"}, ...]
```

### Stap 6: UI wordt bijgewerkt
```vue
<template>
    <div v-for="user in users" :key="user.id">
        {{ user.name }}
    </div>
</template>
```

## 📝 Praktische Voorbeelden

### Voorbeeld 1: Gebruiker aanmaken

#### Backend Controller:
```java
@PostMapping("/users")
public User createUser(@RequestBody User user) {
    return userService.createUser(user);
}
```

#### Frontend API Call:
```javascript
const newUser = { name: "John Doe", email: "john@example.com" }
const createdUser = await apiService.createUser(newUser)
```

### Voorbeeld 2: Gebruiker bijwerken

#### Backend Controller:
```java
@PutMapping("/users/{id}")
public User updateUser(@PathVariable Long id, @RequestBody User user) {
    return userService.updateUser(id, user);
}
```

#### Frontend API Call:
```javascript
const updatedUser = await apiService.updateUser(userId, updatedData)
```

### Voorbeeld 3: Gebruiker verwijderen

#### Backend Controller:
```java
@DeleteMapping("/users/{id}")
public void deleteUser(@PathVariable Long id) {
    userService.deleteUser(id);
}
```

#### Frontend API Call:
```javascript
await apiService.deleteUser(userId)
```

## 🛠️ Development Tips

### 1. Error Handling
```javascript
try {
    const result = await apiService.getData()
    // Succes
} catch (error) {
    if (error.response?.status === 404) {
        // Niet gevonden
    } else if (error.response?.status === 500) {
        // Server error
    } else {
        // Andere error
    }
}
```

### 2. Loading States
```javascript
const loading = ref(false)
const error = ref(null)

const loadData = async () => {
    loading.value = true
    error.value = null
    
    try {
        const result = await apiService.getData()
        data.value = result
    } catch (err) {
        error.value = err.message
    } finally {
        loading.value = false
    }
}
```

### 3. Reactive Data
```javascript
import { ref, computed } from 'vue'

const users = ref([])
const filteredUsers = computed(() => {
    return users.value.filter(user => user.active)
})
```

## 🔍 Debugging

### Backend Logs
Spring Boot toont alle HTTP requests in de console:
```
2025-08-28 13:15:30.123  INFO --- [http-nio-8155-exec-1] 
o.s.web.servlet.DispatcherServlet : Completed initialization in 1 ms
```

### Frontend Console
Open browser DevTools (F12) om:
- Network requests te zien
- JavaScript errors te bekijken
- Console logs te lezen

### CORS Issues
Als je CORS errors ziet:
1. Controleer of backend draait op poort 8155
2. Controleer CORS configuratie
3. Controleer of URLs kloppen

## 📚 Volgende Stappen

Nu je de basis begrijpt, kun je:
1. **Meer endpoints toevoegen** in je controllers
2. **Database integratie** toevoegen met JPA
3. **Authentication** implementeren
4. **File uploads** toevoegen
5. **Real-time updates** met WebSockets

## 🆘 Troubleshooting

### Backend start niet
- Controleer Java versie (21+)
- Controleer Maven installatie
- Controleer of poort 8155 beschikbaar is

### Frontend kan niet verbinden
- Controleer backend URL in API service (http://localhost:8155)
- Controleer CORS configuratie
- Controleer firewall instellingen

### API calls falen
- Controleer backend logs
- Controleer browser Network tab
- Controleer endpoint URLs

## 🎯 Test de Communicatie

Na het starten van beide services, ga naar **http://localhost:5173** en test:

1. **Health Check** - Controleer of backend draait
2. **Test Verbinding** - Test basis communicatie
3. **Echo Bericht** - Stuur een bericht naar backend en krijg antwoord

---

**Tip:** Begin klein en bouw geleidelijk op. Test elke stap en gebruik de browser console en backend logs om te debuggen!
