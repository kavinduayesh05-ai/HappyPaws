package com.happypaws.backend.service;

import com.happypaws.backend.dto.pet.PetRequest;
import com.happypaws.backend.dto.pet.PetResponse;
import com.happypaws.backend.entity.Pet;
import com.happypaws.backend.exception.ApiException;
import com.happypaws.backend.repository.PetRepository;
import com.happypaws.backend.repository.UserRepository;
import com.happypaws.backend.security.AppUserPrincipal;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class PetService {

    private final PetRepository petRepository;
    private final UserRepository userRepository;

    @Transactional(readOnly = true)
    public List<PetResponse> myPets(AppUserPrincipal owner) {
        return petRepository.findByOwnerId(owner.getId()).stream().map(PetResponse::from).toList();
    }

    @Transactional
    public PetResponse create(PetRequest req, AppUserPrincipal owner) {
        Pet pet = Pet.builder().owner(userRepository.getReferenceById(owner.getId())).build();
        apply(pet, req);
        return PetResponse.from(petRepository.save(pet));
    }

    @Transactional
    public PetResponse update(Long id, PetRequest req, AppUserPrincipal owner) {
        Pet pet = findOwned(id, owner);
        apply(pet, req);
        return PetResponse.from(pet);
    }

    @Transactional
    public void delete(Long id, AppUserPrincipal owner) {
        petRepository.delete(findOwned(id, owner));
        petRepository.flush(); // surface "pet is used by a question" errors here
    }

    /** Loads a pet and checks it belongs to the logged-in owner. */
    public Pet findOwned(Long id, AppUserPrincipal owner) {
        Pet pet = petRepository.findById(id).orElseThrow(() -> ApiException.notFound("Pet not found"));
        if (!pet.getOwner().getId().equals(owner.getId())) {
            throw ApiException.notFound("Pet not found"); // don't reveal other people's pets
        }
        return pet;
    }

    private void apply(Pet pet, PetRequest req) {
        pet.setName(req.name().trim());
        pet.setSpecies(req.species().trim());
        pet.setBreed(req.breed());
        pet.setBirthDate(req.birthDate());
        pet.setWeightKg(req.weightKg());
        pet.setGender(req.gender());
        pet.setVaccinated(Boolean.TRUE.equals(req.vaccinated()));
    }
}
