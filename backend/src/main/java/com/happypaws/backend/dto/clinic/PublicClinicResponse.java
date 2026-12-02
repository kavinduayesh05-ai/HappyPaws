package com.happypaws.backend.dto.clinic;

import com.happypaws.backend.entity.Clinic;

/** Safe info shown to everyone (no notes, no admin email). */
public record PublicClinicResponse(
        Long id,
        String name,
        String address,
        String district,
        String phone,
        String servicesOffered
) {
    public static PublicClinicResponse from(Clinic c) {
        return new PublicClinicResponse(c.getId(), c.getName(), c.getAddress(),
                c.getDistrict(), c.getPhone(), c.getServicesOffered());
    }
}
