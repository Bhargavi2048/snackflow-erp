package com.snackflow.erp.config;

import com.snackflow.erp.model.*;
import com.snackflow.erp.repository.*;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;

@Component
public class DataInitializer implements CommandLineRunner {

    private final UserRepository userRepository;
    private final ItemRepository itemRepository;
    private final PartyRepository partyRepository;
    private final BomRecipeRepository bomRecipeRepository;
    private final BomItemRepository bomItemRepository;
    private final StockLedgerRepository stockLedgerRepository;
    private final PasswordEncoder passwordEncoder;

    public DataInitializer(UserRepository userRepository,
                           ItemRepository itemRepository,
                           PartyRepository partyRepository,
                           BomRecipeRepository bomRecipeRepository,
                           BomItemRepository bomItemRepository,
                           StockLedgerRepository stockLedgerRepository,
                           PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.itemRepository = itemRepository;
        this.partyRepository = partyRepository;
        this.bomRecipeRepository = bomRecipeRepository;
        this.bomItemRepository = bomItemRepository;
        this.stockLedgerRepository = stockLedgerRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    @Transactional
    public void run(String... args) {
        if (userRepository.count() == 0) {
            seedMasterData();
        }
    }

    @Transactional
    public void seedMasterData() {
        System.out.println(">>> Initializing SnackFlow ERP Master Data & Section 5 Opening Stocks <<<");

        // 1. Users
        String encodedPass = passwordEncoder.encode("password123");
        userRepository.save(new User("owner", encodedPass, "R. Senthil Nathan (Managing Director)", Role.ROLE_OWNER, "+91 98406 66666"));
        userRepository.save(new User("admin", encodedPass, "Meenakshi Sundaram (Factory Admin)", Role.ROLE_ADMIN, "+91 98403 33333"));
        userRepository.save(new User("salesman_a", encodedPass, "Ramesh Kumar (Salesman A)", Role.ROLE_SALESMAN, "+91 98401 11111"));
        userRepository.save(new User("salesman_b", encodedPass, "Suresh Babu (Salesman B)", Role.ROLE_SALESMAN, "+91 98402 22222"));
        userRepository.save(new User("production", encodedPass, "Muthusamy K. (Floor Supervisor)", Role.ROLE_PRODUCTION, "+91 98404 44444"));
        userRepository.save(new User("auditor", encodedPass, "V. Ramanathan & Co. (Chartered Accountant)", Role.ROLE_AUDITOR, "+91 98405 55555"));

        // 2. Items Master
        Item flour = itemRepository.save(new Item("RM-FLOUR", "Flour (Raw Material)", Item.Category.RAW_MATERIAL, Item.Unit.KG, "1101", new BigDecimal("5.00"), BigDecimal.ZERO, new BigDecimal("50.00")));
        Item oil = itemRepository.save(new Item("RM-OIL", "Cooking Oil (Raw Material)", Item.Category.RAW_MATERIAL, Item.Unit.LITRE, "1507", new BigDecimal("5.00"), BigDecimal.ZERO, new BigDecimal("15.00")));
        Item spice = itemRepository.save(new Item("RM-SPICE", "Salt and Spice Mix (Raw Material)", Item.Category.RAW_MATERIAL, Item.Unit.KG, "0910", new BigDecimal("5.00"), BigDecimal.ZERO, new BigDecimal("3.00")));
        Item pouch = itemRepository.save(new Item("PK-POUCH-200G", "200g Pouch (Packaging)", Item.Category.PACKAGING, Item.Unit.PIECE, "3923", new BigDecimal("18.00"), BigDecimal.ZERO, new BigDecimal("200.00")));
        Item carton = itemRepository.save(new Item("PK-CARTON-20", "Carton (holds 20 pkts) (Packaging)", Item.Category.PACKAGING, Item.Unit.PIECE, "4819", new BigDecimal("12.00"), BigDecimal.ZERO, new BigDecimal("10.00")));
        Item murukku = itemRepository.save(new Item("FG-MURUKKU-200G", "Murukku 200g (Finished Goods)", Item.Category.FINISHED_GOODS, Item.Unit.PACKET, "1905", new BigDecimal("5.00"), new BigDecimal("50.00"), new BigDecimal("100.00")));

        // 3. BOM Recipe for Murukku 200g
        BomRecipe recipe = bomRecipeRepository.save(new BomRecipe(murukku, "Murukku 200g Standard Batch (200 pkts)", BigDecimal.ONE, 200, "Standard 1 batch yield = 200 packets"));
        bomItemRepository.save(new BomItem(recipe, flour, new BigDecimal("40.0000"), Item.Unit.KG));
        bomItemRepository.save(new BomItem(recipe, oil, new BigDecimal("10.0000"), Item.Unit.LITRE));
        bomItemRepository.save(new BomItem(recipe, spice, new BigDecimal("1.2000"), Item.Unit.KG));
        bomItemRepository.save(new BomItem(recipe, pouch, new BigDecimal("200.0000"), Item.Unit.PIECE));
        bomItemRepository.save(new BomItem(recipe, carton, new BigDecimal("10.0000"), Item.Unit.PIECE));

        // 4. Parties Master
        partyRepository.save(new Party("CUST-RET-A", "Retailer A", Party.PartyType.CUSTOMER, "33AABCR1234A1Z1", "Tamil Nadu", "33", "14 Bazaar Street, Tiruchirappalli, Tamil Nadu", "+91 94431 12345"));
        partyRepository.save(new Party("CUST-DIST-B", "Distributor B", Party.PartyType.CUSTOMER, "29AABCD5678B1Z2", "Karnataka", "29", "88 Commercial Street, Bengaluru, Karnataka", "+91 98860 67890"));
        partyRepository.save(new Party("SUPP-MURUGAN", "Sri Murugan Agro Mills", Party.PartyType.SUPPLIER, "33AAACM9876K1Z9", "Tamil Nadu", "33", "45 Mill Road, Dindigul, Tamil Nadu", "+91 94422 98765"));

        // 5. Section 5 Opening Stock in Stock Ledger
        LocalDate opDate = LocalDate.of(2026, 11, 1);
        recordOpeningStock(flour, new BigDecimal("100.0000"), new BigDecimal("42.00"), opDate);
        recordOpeningStock(oil, new BigDecimal("30.0000"), new BigDecimal("140.00"), opDate);
        recordOpeningStock(spice, new BigDecimal("5.0000"), new BigDecimal("200.00"), opDate);
        recordOpeningStock(pouch, new BigDecimal("500.0000"), new BigDecimal("2.50"), opDate);
        recordOpeningStock(carton, new BigDecimal("30.0000"), new BigDecimal("15.00"), opDate);
        recordOpeningStock(murukku, new BigDecimal("50.0000"), new BigDecimal("30.00"), opDate);

        System.out.println("✓ Master data and opening stocks successfully initialized!");
    }

    private void recordOpeningStock(Item item, BigDecimal qty, BigDecimal rate, LocalDate date) {
        BigDecimal totalVal = qty.multiply(rate);
        stockLedgerRepository.save(new StockLedger(
                date,
                item,
                StockLedger.MovementType.OPENING,
                "OPENING",
                "OPENING-2026-11",
                qty,
                qty,
                rate,
                totalVal,
                "BATCH-OP-01",
                LocalDate.of(2027, 5, 1)
        ));
    }
}
