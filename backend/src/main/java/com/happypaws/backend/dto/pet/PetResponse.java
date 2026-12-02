package com.happypaws.backend.dto.pet;

import com.happypaws.backend.entity.Pet;

import java.time.LocalDate;
import java.time.Period;

public record PetResponse(
        Long id,
        String name,
        String species,
        String breed,
        LocalDate birthDate,
        String age,
        Double weightKg,
        String gender,
        boolean vaccinated
) {
    public static PetResponse from(Pet p) {
        return new PetResponse(p.getId(), p.getName(), p.getSpecies(), p.getBreed(),
                p.getBirthDate(), ageText(p.getBirthDate()), p.getWeightKg(), p.getGender(), p.isVaccinated());
    }

    /** "4 years", "3 months", "2 weeks" */
    private static String ageText(LocalDate birth) {
        if (birth == null) return null;
        Period p = Period.between(birth, LocalDate.now());
        if (p.getYears() > 0) return p.getYears() + (p.getYears() == 1 ? " year" : " years");
        if (p.getMonths() > 0) return p.getMonths() + (p.getMonths() == 1 ? " month" : " months");
        int weeks = p.getDays() / 7;
        return weeks + (weeks == 1 ? " week" : " weeks");
    }
}
