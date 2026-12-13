import revikalPortrait from '../assets/documentation/pengurus/revikal.webp'
import ditaPortrait from '../assets/documentation/pengurus/dita-nurfadillah.webp'
import destianyPortrait from '../assets/documentation/pengurus/destiany-putri-g.webp'
import dwiPortrait from '../assets/documentation/pengurus/dwi-maharani.webp'
import raisyaPortrait from '../assets/documentation/pengurus/raisya-septiani-r.webp'
import salwaPortrait from '../assets/documentation/pengurus/salwa-auliya-k.webp'
import ririsPortrait from '../assets/documentation/pengurus/riris-nuraisyah.webp'
import diniPortrait from '../assets/documentation/pengurus/dini-dwi-handayani.jpg'
import elsyaPortrait from '../assets/documentation/pengurus/elsya-bilqisty.jpg'
import taufikPortrait from '../assets/documentation/pengurus/taufik-supriatna.jpg'

export const advisor = {
  id: 'advisor',
  name: 'Achmad Subagdja, SE., M.M.',
  role: 'Pembina',
  unit: 'Pembina',
}

export const executiveTeam = [
  {
    id: 'chair',
    name: 'Zaeni Halim Hadia R',
    role: 'Ketua Umum',
    unit: 'Pengurus Inti',
    memberNumber: 'I-035-HAS',
  },
  {
    id: 'secretary',
    name: 'Dwi Maharani',
    role: 'Sekretaris',
    unit: 'Pengurus Inti',
    memberNumber: 'I-036-HAS',
    image: dwiPortrait,
    imageAlt: 'Foto dokumentasi Dwi Maharani dalam seragam kepengurusan IPAMA.',
  },
  {
    id: 'treasurer-1',
    name: 'Dini Dwi Handayani',
    role: 'Bendahara I',
    unit: 'Pengurus Inti',
    memberNumber: 'I-037-HAS',
    image: diniPortrait,
    imageAlt: 'Foto Dini Dwi Handayani dalam seragam kepengurusan IPAMA.',
  },
]

export const organizationDivisions = [
  {
    id: 'diklat',
    number: '01',
    name: 'Pendidikan dan Pelatihan',
    shortName: 'DIKLAT',
    description: 'Bidang pendidikan dan pelatihan.',
    members: [
      {
        id: 'danlat',
        name: 'Elsya Bilqisty',
        role: 'DANLAT',
        memberNumber: 'I-038-HAS',
        image: elsyaPortrait,
        imageAlt: 'Foto Elsya Bilqisty dalam seragam kepengurusan IPAMA.',
      },
      {
        id: 'education',
        name: 'Muhammad Azmi F',
        role: 'Pendidikan',
        memberNumber: 'I-039-HAS',
      },
      {
        id: 'training-1',
        name: 'Destiany Putri G',
        role: 'Pelatihan I',
        memberNumber: 'I-040-HAS',
        image: destianyPortrait,
        imageAlt: 'Foto dokumentasi Destiany Putri G dalam seragam kepengurusan IPAMA.',
      },
    ],
  },
  {
    id: 'litbang',
    number: '02',
    name: 'Penelitian dan Pengembangan',
    shortName: 'LITBANG',
    description: 'Bidang penelitian dan pengembangan.',
    members: [
      {
        id: 'danlitbang',
        name: 'Saiful Anwar',
        role: 'DANLITBANG',
        memberNumber: 'I-041-HAS',
      },
      {
        id: 'research',
        name: 'Sunandar',
        role: 'Penelitian',
        memberNumber: 'I-042-HAS',
      },
      {
        id: 'development-1',
        name: 'Deri Mohammad',
        role: 'Pengembangan I',
      },
    ],
  },
  {
    id: 'kamdis',
    number: '03',
    name: 'Keamanan dan Disiplin',
    shortName: 'KAMDIS',
    description: 'Bidang keamanan dan disiplin.',
    members: [
      {
        id: 'discipline',
        name: 'Raisya Septiani R',
        role: 'Disiplin',
        memberNumber: 'I-043-HAS',
        image: raisyaPortrait,
        imageAlt: 'Foto dokumentasi Raisya Septiani R dalam seragam kepengurusan IPAMA.',
      },
    ],
  },
  {
    id: 'perlog',
    number: '04',
    name: 'Perbekalan dan Logistik',
    shortName: 'PERLOG',
    description: 'Bidang perbekalan dan logistik.',
    members: [
      {
        id: 'danbek',
        name: 'Revikal',
        role: 'DANBEK',
        image: revikalPortrait,
        imageAlt: 'Foto dokumentasi Revikal dalam seragam kepengurusan IPAMA.',
      },
      {
        id: 'procurement-1',
        name: 'Yoana Sawitri A',
        role: 'Pembekalan I',
        memberNumber: 'I-044-HAS',
      },
      {
        id: 'logistics-1',
        name: 'Dita Nurfadilllah',
        role: 'Logistik I',
        memberNumber: 'I-045-HAS',
        image: ditaPortrait,
        imageAlt: 'Foto dokumentasi Dita Nurfadillah dalam seragam kepengurusan IPAMA.',
      },
    ],
  },
  {
    id: 'humedia',
    number: '05',
    name: 'Humas dan Media',
    shortName: 'HUMEDIA',
    description: 'Bidang hubungan masyarakat dan media.',
    members: [
      {
        id: 'danhumedia',
        name: 'Taufik Supriatna',
        role: 'DANHUMEDIA',
        memberNumber: 'I-046-HAS',
        image: taufikPortrait,
        imageAlt: 'Foto Taufik Supriatna dalam seragam kepengurusan IPAMA.',
      },
      {
        id: 'public-relations-1',
        name: 'Rendy Irfansyah',
        role: 'Humas I',
        memberNumber: 'I-047-HAS',
      },
      {
        id: 'public-relations-2',
        name: 'Salwa Auliya K',
        role: 'Humas II',
        memberNumber: 'I-048-HAS',
        image: salwaPortrait,
        imageAlt: 'Foto dokumentasi Salwa Auliya K dalam seragam kepengurusan IPAMA.',
      },
      {
        id: 'media',
        name: 'Riris Nuraisyah',
        role: 'Media',
        memberNumber: 'I-049-HAS',
        image: ririsPortrait,
        imageAlt: 'Foto dokumentasi Riris Nuraisyah dalam seragam kepengurusan IPAMA.',
      },
    ],
  },
]

