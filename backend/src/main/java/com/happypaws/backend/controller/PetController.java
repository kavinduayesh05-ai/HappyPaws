package com.happypaws.backend.controller;

import com.happypaws.backend.dto.pet.PetRequest;
import com.happypaws.backend.dto.pet.PetResponse;
import com.happypaws.backend.security.AppUserPrincipal;
import com.happypaws.backend.service.PetService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/pets")
@RequiredArgsConstructor
@PreAuthorize("hasRole('OWNER')")
public class PetController {

    private final PetService petService;

    @GetMapping
    public List<PetResponse> myPets(@AuthenticationPrincipal AppUserPrincipal owner) {
        return petService.myPets(owner);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public PetResponse create(@Valid @RequestBody PetRequest request,
                              @AuthenticationPrincipal AppUserPrincipal owner) {
        return petService.create(request, owner);
    }

    @PutMapping("/{id}")
    public PetResponse update(@PathVariable Long id, @Valid @RequestBody PetRequest request,
                              @AuthenticationPrincipal AppUserPrincipal owner) {
        return petService.update(id, request, owner);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id, @AuthenticationPrincipal AppUserPrincipal owner) {
        petService.delete(id, owner);
    }
}
