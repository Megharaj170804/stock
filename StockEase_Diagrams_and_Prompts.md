# StockEase: Diagrams & Prompt Guide

This document contains **Mermaid.js code** for all major software engineering diagrams, along with the **exact prompts** you can use to refine or recreate them in ChatGPT. 

---

## 1. Entity-Relationship Diagram (ERD)

**ChatGPT Prompt:**
> "I am building an inventory and sales management system called StockEase. The tech stack uses React, TypeScript, and Firebase Firestore. Create an Entity Relationship Diagram (ERD) using Mermaid.js syntax. The database has collections for `Users` (Admin/Employee roles), `Products` (Inventory details, prices, stock count), `Categories`, and `Sales` (transaction records linking employee, products, and total amounts). Ensure relationships and cardinalities are accurate."

**Mermaid JS Code:**
```mermaid
flowchart TD
    %% Entities
    U[USER]
    P[PRODUCT]
    C[CATEGORY]
    S[SALE]

    %% Relationships
    U_S{Processes}
    C_P{Contains}
    S_P{Includes}

    %% User Attributes
    U_ID([User ID PK])
    U_Name([Name])
    U_Email([Email])
    U_Role([Role])
    U --- U_ID
    U --- U_Name
    U --- U_Email
    U --- U_Role

    %% Product Attributes
    P_ID([Product ID PK])
    P_Name([Name])
    P_Price([Price])
    P_Stock([Stock Quantity])
    P --- P_ID
    P --- P_Name
    P --- P_Price
    P --- P_Stock

    %% Category Attributes
    C_ID([Category ID PK])
    C_Name([Name])
    C --- C_ID
    C --- C_Name

    %% Sale Attributes
    S_ID([Sale ID PK])
    S_Amount([Total Amount])
    S_Date([Sale Date])
    S --- S_ID
    S --- S_Amount
    S --- S_Date

    %% Connections
    U -- 1 --- U_S --- N --> S
    C -- 1 --- C_P --- N --> P
    S -- M --- S_P --- N --> P
```

---

## 2. System Architecture Diagram

**ChatGPT Prompt:**
```mermaid
flowchart TD
    %% Define styles
    classDef client fill:#e0f7fa,stroke:#006064,stroke-width:2px;
    classDef backend fill:#fff3e0,stroke:#e65100,stroke-width:2px;

    %% Layers
    subgraph Client ["Frontend Client - Web Browser"]
        UI["React.js Interface\n(Tailwind CSS)"]:::client
        State["State Management\n(React Hooks / TypeScript)"]:::client
        Charts["Analytics Dashboard\n(Recharts)"]:::client
        Export["Report Generators\n(jsPDF / XLSX)"]:::client
    end

    subgraph Backend ["Firebase Cloud Backend"]
        Auth[("Firebase\nAuthentication")]:::backend
        DB[("Cloud Firestore\n(NoSQL Database)")]:::backend
    end

    %% Interactions
    UI <-->|User Interaction| State
    State <-->|Fetch / Sync Real-time| DB
    State <-->|Login / Role Verification| Auth
    DB -->|Real-time Sales Data| Charts
    State -->|Generate Invoices / Reports| Export
```

---

## 3. Use Case Diagram

**ChatGPT Prompt:**
```mermaid
flowchart LR
    %% Actors
    Admin(((Admin)))
    Employee(((Employee)))

    %% System Boundary
    subgraph StockEase System
        UC1([Login & Authentication])
        UC2([View Product Inventory])
        UC3([Process Customer Sales])
        UC4([Manage Inventory: Add/Edit/Delete])
        UC5([View Analytics & Sales Dashboard])
        UC6([Generate & Export Reports])
        UC7([Manage Users & Access Roles])
    end

    %% Employee Capabilities
    Employee --> UC1
    Employee --> UC2
    Employee --> UC3

    %% Admin Capabilities
    Admin --> UC1
    Admin --> UC2
    Admin --> UC3
    Admin --> UC4
    Admin --> UC5
    Admin --> UC6
    Admin --> UC7
```

---

## 4. Class Diagram (Data Models / Interfaces)

**ChatGPT Prompt:**
> "Write a Class Diagram in Mermaid.js syntax mapping out the core TypeScript Interfaces for my React-Firebase application. It should include `User`, `Product`, `Sale`, `SaleItem`, and `Category` entities, showcasing their data types and methods related to fetching and pushing to Firestore."

**Mermaid JS Code:**
```mermaid
classDiagram
    class User {
        +String uid
        +String name
        +String email
        +String role
        +Date createdAt
        +login()
        +logout()
        +getRole()
    }

    class Product {
        +String productId
        +String name
        +Number price
        +Number stockQuantity
        +String categoryId
        +addStock(amount)
        +reduceStock(amount)
        +updatePrice(newPrice)
    }

    class Category {
        +String categoryId
        +String name
    }

    class Sale {
        +String saleId
        +String employeeId
        +Number totalAmount
        +Date date
        +calculateTotal()
        +submitSale()
    }

    class SaleItem {
        +String itemId
        +String productId
        +Number quantity
        +Number unitPrice
        +Number subTotal
    }

    User "1" -- "*" Sale : processes
    Sale "1" *-- "*" SaleItem : contains
    Product "1" -- "*" SaleItem : referenced in
    Category "1" -- "*" Product : categorizes
```

---

## 5. Data Flow Diagrams (DFD)

### Level 0 DFD (Context Diagram)

**ChatGPT Prompt:**
> "Create a DFD Level 0 (Context Diagram) in Mermaid.js for StockEase. Show the 'StockEase System' as the central process, with 'Admin' and 'Employee' as external entities providing inputs to the system and receiving outputs (reports, statuses) from the system."

**Mermaid JS Code:**
```mermaid
graph LR
    Admin([Admin]) -- Product Details, User Configs --> System((StockEase System))
    System -- Reports, Alerts, Analytics --> Admin
    
    Employee([Employee]) -- Sale Details, Login Credentials --> System
    System -- Sale Confirmation, Inventory Status --> Employee
```

### Level 1 DFD

**ChatGPT Prompt:**
> "Create a Level 1 Data Flow Diagram (DFD) in Mermaid.js for the StockEase system. Break down the system into core processes: 1.0 Authentication, 2.0 Inventory Management, 3.0 Sales Processing, and 4.0 Report Generation. Include two data stores: Users DB and Main DB (Firestore). Connect Admin and Employee to the appropriate processes."

**Mermaid JS Code:**
```mermaid
graph TD
    Admin([Admin])
    Employee([Employee])

    subgraph Processes
        P1((1.0 Authentication))
        P2((2.0 Inventory Management))
        P3((3.0 Sales Processing))
        P4((4.0 Report & Analytics))
    end

    subgraph Data Stores
        D1[(Users Collection)]
        D2[(Products & Sales Collection)]
    end

    %% Auth Flow
    Employee -->|Credentials| P1
    Admin -->|Credentials| P1
    P1 <-->|Verify| D1
    P1 -->|Auth Token| Employee

    %% Inventory Management Flow
    Admin -->|Add/Edit Product| P2
    P2 <-->|Update Stock| D2

    %% Sales Processing Flow
    Employee -->|Scan/Select Item, Submit| P3
    P3 -->|Reduce Stock, Log Sale| D2
    D2 -->|Stock Levels| P3
    
    %% Reporting Flow
    Admin -->|Request Reports| P4
    D2 -->|Fetch Sales/Inventory Data| P4
    P4 -->|PDF / Excel / Dashboards| Admin
```

---

## 6. Flowchart (Recording a Sale)

**ChatGPT Prompt:**
> "Create a detailed flowchart using Mermaid.js syntax documenting the step-by-step logic of an Employee processing a new sale in StockEase. The flow should cover selecting items, checking stock availability, adding them to a cart, calculating totals, processing the transaction, returning stock shortage errors if needed, and saving to Firestore."

**Mermaid JS Code:**
```mermaid
flowchart TD
    Start([Start New Sale Transaction]) --> Select[Employee searches/selects product]
    Select --> Quant[Input Quantity]
    Quant --> Check{Is Stock Available?}
    
    Check -- No --> Alert[Show 'Out of Stock' Error Alert]
    Alert --> Select
    
    Check -- Yes --> AddCart[Add item to Cart Array]
    AddCart --> More{Add more items?}
    More -- Yes --> Select
    
    More -- No --> Total[Calculate Cart Total]
    Total --> Review[Review Order Details]
    Review --> Confirm{Confirm Sale?}
    
    Confirm -- No --> Select
    Confirm -- Yes --> Process[Process Transaction via Firestore]
    
    Process --> UpdateStock[Batch Write: Reduce Product Stock]
    UpdateStock --> LogSale[Batch Write: Add Document to Sales Collection]
    LogSale --> Success[Show Success Notification]
    Success --> Invoice[Generate/Print Invoice]
    Invoice --> End([Transaction Complete])
```

---

## 7. Data Flow Diagrams (Level 2)

### Level 2 DFD: 2.0 Inventory Management
**ChatGPT Prompt:**
> "Create a DFD Level 2 in Mermaid.js flowchart syntax covering the 2.0 Inventory Management process for StockEase. Break it down into 2.1 Add Product, 2.2 Update Stock/Details, and 2.3 Delete Product. Show inputs from the Admin and interactions with the Products DB."

**Mermaid JS Code:**
```mermaid
flowchart TD
    Admin([Admin])
    DB[(Products Database)]

    P21((2.1 Add Product))
    P22((2.2 Update Product))
    P23((2.3 Delete Product))

    Admin -->|New Product Details| P21
    P21 -->|Insert Record| DB

    Admin -->|Modified Details/Stock| P22
    DB -->|Current Data| P22
    P22 -->|Update Record| DB

    Admin -->|Product ID to Delete| P23
    P23 -->|Remove Record| DB
```

### Level 2 DFD: 3.0 Sales Processing
**ChatGPT Prompt:**
> "Create a DFD Level 2 in Mermaid.js flowchart syntax covering the 3.0 Sales Processing flow for StockEase. Break down into 3.1 Cart Management, 3.2 Total Calculation, and 3.3 Transaction Logging. Connect inputs from Employee and database verifications."

**Mermaid JS Code:**
```mermaid
flowchart TD
    Employee([Employee])
    ProdDB[(Products DB)]
    SalesDB[(Sales DB)]

    P31((3.1 Cart Management))
    P32((3.2 Calculate Total))
    P33((3.3 Log Transaction))

    Employee -->|Scan/Select Product| P31
    ProdDB -->|Stock/Price Details| P31
    P31 -->|Cart Items| P32

    P32 -->|Totals & Taxes| P33
    Employee -->|Payment Confirmed| P33
    P33 -->|Deduct Stock| ProdDB
    P33 -->|Save Sale Record| SalesDB
```

---

## 8. Sequence Diagram (Processing a Sale)

**ChatGPT Prompt:**
> "Create a Sequence Diagram in Mermaid.js showing the interaction between the Employee (Actor), React Frontend, Firebase Backend, and the Database when processing a sale in StockEase."

**Mermaid JS Code:**
```mermaid
sequenceDiagram
    actor Employee
    participant UI as React Frontend
    participant Auth as Firebase Auth
    participant DB as Firestore DB

    Employee->>UI: Selects products & clicks 'Checkout'
    UI->>Auth: Verify Employee Session
    Auth-->>UI: Session Valid
    
    UI->>DB: Check current stock availability
    DB-->>UI: Stock data returned
    
    alt Stock Available
        UI->>Employee: Show Total & Request Payment Confirmation
        Employee->>UI: Confirms Payment
        UI->>DB: Batch Write (Log Sale + Deduct Stock)
        DB-->>UI: Write Success
        UI->>Employee: Display Receipt / Success screen
    else Out of Stock
        UI->>Employee: Display 'Insufficient Stock' Error
    end
```

---

## 9. State Diagram (Product Stock Status)

**ChatGPT Prompt:**
> "Create a State Diagram in Mermaid.js showing the different states a Product's stock can be in within the StockEase system: In-Stock, Low-Stock, and Out-of-Stock."

**Mermaid JS Code:**
```mermaid
stateDiagram-v2
    [*] --> InStock: Product Added

    InStock --> LowStock: Stock drops below threshold
    LowStock --> InStock: Admin restocks item
    
    LowStock --> OutOfStock: Last item sold
    InStock --> OutOfStock: High volume sale empties stock
    
    OutOfStock --> InStock: Admin restocks item
    OutOfStock --> [*]: Product discontinued/Deleted
```

---

## 10. Component Diagram (Frontend Structure)

**ChatGPT Prompt:**
> "Create a Component Diagram using Mermaid.js flowchart syntax for a React application (StockEase) using Shadcn UI. Show the main App component routing to Authentication, Dashboard, Inventory Page, and Sales Page components."

**Mermaid JS Code:**
```mermaid
flowchart TD
    App[App.tsx (Main Router)]
    
    subgraph Pages
        AuthPage[Authentication Page]
        AdminDash[Admin Dashboard]
        InvPage[Inventory Management Page]
        SalesPage[Sales Processing Page]
    end
    
    subgraph Shared Components
        Nav[Sidebar/Navbar]
        Table[Shadcn Data Table]
        Charts[Recharts Modules]
        Modals[Dialog/Modals]
    end

    App --> AuthPage
    App --> AdminDash
    App --> InvPage
    App --> SalesPage

    AdminDash --> Nav
    InvPage --> Nav
    SalesPage --> Nav

    AdminDash --> Charts
    InvPage --> Table
    SalesPage --> Table
    InvPage --> Modals
```

---

## 11. Deployment Diagram

**ChatGPT Prompt:**
> "Create a Deployment Diagram using Mermaid.js flowchart syntax showing the physical deployment of StockEase. Client devices connect via HTTPS to Firebase Hosting (delivering the React Vite bundle). The bundle interacts directly with Firebase Authentication and Cloud Firestore over the network."

**Mermaid JS Code:**
```mermaid
flowchart TD
    subgraph Client Node
        Browser["Web Browser\n(Desktop, Tablet, Mobile)"]
    end
    
    subgraph Firebase Cloud Environment
        Hosting["Firebase Hosting\n(Serves Static Vite Bundle: HTML/JS/CSS)"]
        AuthService["Firebase Authentication Service"]
        DBNode["Cloud Firestore Node\n(NoSQL Secure Data Storage)"]
    end

    Browser -- "HTTPS Request" --> Hosting
    Browser -- "Token Verification" --> AuthService
    Browser -- "Real-time RPC/HTTPS" --> DBNode
```
