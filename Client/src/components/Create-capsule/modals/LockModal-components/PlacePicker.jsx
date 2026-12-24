import React, { useCallback, useRef, useState } from 'react';
import { useJsApiLoader } from '@react-google-maps/api';
import LocationInput from './LocationInput';
import MapComponent from './MapComponent';
import styles from '../Modals.module.css';

// 'marker' is needed for AdvancedMarkerElement, 'places' for PlaceAutocompleteElement.
const libraries = ['places', 'marker'];
const defaultCenter = { lat: 20.5937, lng: 78.9629 };

const coordinatesText = ({ lat, lng }) => `${lat.toFixed(6)}, ${lng.toFixed(6)}`;

/**
 * Chooses a place by search, on the map, or from where the person is now. The
 * last one also works when Google Maps cannot be loaded.
 *
 * @param {object} props
 * @param {{address: string, lat: number, lng: number}|null} props.place
 * @param {(place: object) => void} props.onPlace
 */
const PlacePicker = ({ place, onPlace }) => {
  const mapRef = useRef(null);
  const [error, setError] = useState('');
  const { isLoaded, loadError } = useJsApiLoader({
    googleMapsApiKey: import.meta.env.VITE_GOOGLE_MAPS_API_KEY,
    libraries,
    // PlaceAutocompleteElement ships in the weekly channel.
    version: 'weekly',
  });

  /** Sets a point right away, and its address once Google has found it. */
  const choosePoint = useCallback(
    (point) => {
      setError('');
      onPlace({ ...point, address: coordinatesText(point) });
      if (!window.google?.maps?.Geocoder) return;
      new window.google.maps.Geocoder().geocode({ location: point }, (results, status) => {
        if (status === 'OK' && results[0]) onPlace({ ...point, address: results[0].formatted_address });
      });
    },
    [onPlace]
  );

  const handleMapClick = useCallback(
    (event) => choosePoint({ lat: event.latLng.lat(), lng: event.latLng.lng() }),
    [choosePoint]
  );

  const chooseHere = useCallback(
    () =>
      new Promise((resolve) => {
        if (!navigator.geolocation) {
          setError('This browser cannot tell where you are.');
          resolve();
          return;
        }
        navigator.geolocation.getCurrentPosition(
          ({ coords }) => {
            choosePoint({ lat: coords.latitude, lng: coords.longitude });
            resolve();
          },
          () => {
            setError('Your location could not be read. Allow it for this site in the browser, then try again.');
            resolve();
          },
          { enableHighAccuracy: true, timeout: 10000 }
        );
      }),
    [choosePoint]
  );

  return (
    <>
      <LocationInput
        isLoaded={isLoaded}
        isUnavailable={Boolean(loadError)}
        address={place?.address}
        onUseCurrentLocation={chooseHere}
        onPlaceSelected={onPlace}
      />
      {error && <p className={styles.locationHint} role="alert">{error}</p>}
      {loadError ? (
        <p className={styles.locationHint}>The map could not be loaded. You can still use your current location.</p>
      ) : (
        <MapComponent
          isLoaded={isLoaded}
          mapCenter={place ? { lat: place.lat, lng: place.lng } : defaultCenter}
          marker={place && { lat: place.lat, lng: place.lng }}
          onMapClick={handleMapClick}
          mapRef={mapRef}
        />
      )}
    </>
  );
};

export default PlacePicker;
