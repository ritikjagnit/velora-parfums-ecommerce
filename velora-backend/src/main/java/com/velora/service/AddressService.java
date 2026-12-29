package com.velora.service;

import com.velora.entity.Address;
import com.velora.entity.User;
import com.velora.exception.ApiException;
import com.velora.repository.AddressRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class AddressService {

    private final AddressRepository addressRepository;

    @Transactional(readOnly = true)
    public List<Address> getAddresses(User user) {
        return addressRepository.findByUserIdOrderByIsDefaultDescCreatedAtDesc(user.getId());
    }

    @Transactional
    public Address addAddress(User user, Address address) {
        address.setUser(user);
        if (Boolean.TRUE.equals(address.getIsDefault())) {
            List<Address> existing = addressRepository.findByUserIdOrderByIsDefaultDescCreatedAtDesc(user.getId());
            existing.forEach(a -> a.setIsDefault(false));
            addressRepository.saveAll(existing);
        }
        return addressRepository.save(address);
    }

    @Transactional
    public void deleteAddress(User user, Long id) {
        Address address = addressRepository.findById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Address not found"));
        if (!address.getUser().getId().equals(user.getId())) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Access denied");
        }
        addressRepository.delete(address);
    }
}
