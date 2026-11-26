package com.snackflow.erp.controller;

import com.snackflow.erp.model.Item;
import com.snackflow.erp.model.Party;
import com.snackflow.erp.repository.ItemRepository;
import com.snackflow.erp.repository.PartyRepository;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1")
public class MasterDataController {

    private final ItemRepository itemRepository;
    private final PartyRepository partyRepository;

    public MasterDataController(ItemRepository itemRepository, PartyRepository partyRepository) {
        this.itemRepository = itemRepository;
        this.partyRepository = partyRepository;
    }

    @GetMapping("/items")
    public List<Item> getItems(@RequestParam(required = false) Item.Category category) {
        return category != null ? itemRepository.findByCategoryOrderByNameAsc(category) : itemRepository.findAllByOrderByCategoryAscNameAsc();
    }

    @PostMapping("/items")
    public Item createItem(@RequestBody Item item) {
        return itemRepository.save(item);
    }

    @GetMapping("/parties")
    public List<Party> getParties(@RequestParam(required = false) Party.PartyType type) {
        return type != null ? partyRepository.findByTypeOrderByNameAsc(type) : partyRepository.findAllByOrderByNameAsc();
    }

    @PostMapping("/parties")
    public Party createParty(@RequestBody Party party) {
        return partyRepository.save(party);
    }
}
