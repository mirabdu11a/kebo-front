import { useEffect, useRef } from "react";
import ico from '../assets/location-ico.png'

export default function YandexMap() {
  const mapRef = useRef(null);

  useEffect(() => {
    if (!window.ymaps) return;

    window.ymaps.ready(() => {
      const map = new window.ymaps.Map(mapRef.current, {
        center: [41.356286, 69.259372], 
        zoom: 16,
      });

      const placemark = new window.ymaps.Placemark(
        [41.356286, 69.259372],
        {
          hintContent: "Kebo",
        },
        {
          iconLayout: "default#image",
          iconImageHref: ico, // o'zingni icon
          iconImageSize: [60, 74],
          iconImageOffset: [-30, -60],
        }
      );

      map.geoObjects.add(placemark);
    });
  }, []);

  return (
    <div
      className="YandexMap"
      ref={mapRef}
      style={{ width: "100%"}}
    />
  );
}