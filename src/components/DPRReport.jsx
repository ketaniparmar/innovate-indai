'use client';

import React from 'react';
import { Document, Page, Text, View, StyleSheet } from '@react-pdf/renderer';

// --- STYLING FOR PDF ---
// Note: PDF styling uses a strict subset of CSS (Flexbox mostly).
const styles = StyleSheet.create({
  page: {
    padding: 40,
    backgroundColor: '#ffffff',
    fontFamily: 'Helvetica',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    borderBottomWidth: 2,
    borderBottomColor: '#D4AF37', // Innovate Gold
    paddingBottom: 15,
    marginBottom: 30,
  },
  logoText: {
    fontSize: 24,
    fontWeight: 'black',
    color: '#051626',
    textTransform: 'uppercase',
  },
  reportTitle: {
    fontSize: 10,
    color: '#666666',
    textTransform: 'uppercase',
    letterSpacing: 2,
    textAlign: 'right',
  },
  sectionTitle: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#ffffff',
    backgroundColor: '#051626',
    padding: 8,
    marginTop: 20,
    marginBottom: 10,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    borderBottomWidth: 1,
    borderBottomColor: '#eeeeee',
    paddingVertical: 10,
    paddingHorizontal: 4,
  },
  label: {
    fontSize: 10,
    color: '#666666',
  },
  value: {
    fontSize: 11,
    fontWeight: 'bold',
    color: '#000000',
  },
  highlightValue: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#D4AF37',
  },
  footer: {
    position: 'absolute',
    bottom: 30,
    left: 40,
    right: 40,
    textAlign: 'center',
    fontSize: 8,
    color: '#999999',
    borderTopWidth: 1,
    borderTopColor: '#eeeeee',
    paddingTop: 10,
  }
});

const formatCr = (val) => `Rs. ${(val / 10000000).toFixed(2)} Cr`;

export const DPRReport = ({ project, metrics }) => {
  const beds = project?.inputs?.beds || 60;
  const capex = project?.financial?.totalCapex || (beds * 5500000);
  const speciality = project?.inputs?.speciality || 'Multispeciality';
  const tier = project?.inputs?.cityTier || 'Tier 2';

  return (
    <Document>
      <Page size="A4" style={styles.page}>
        
        {/* HEADER */}
        <View style={styles.header}>
          <Text style={styles.logoText}>Innovate IndAI</Text>
          <View>
            <Text style={styles.reportTitle}>Bankable Project Report</Text>
            <Text style={{ fontSize: 9, color: '#999', marginTop: 4, textAlign: 'right' }}>Confidential & Proprietary</Text>
          </View>
        </View>

        {/* 1. PROJECT EXECUTIVE SUMMARY */}
        <Text style={styles.sectionTitle}>1. Clinical Infrastructure Model</Text>
        <View style={styles.row}>
          <Text style={styles.label}>Total Bed Capacity</Text>
          <Text style={styles.value}>{beds} Beds</Text>
        </View>
        <View style={styles.row}>
          <Text style={styles.label}>Clinical Speciality</Text>
          <Text style={styles.value}>{speciality}</Text>
        </View>
        <View style={styles.row}>
          <Text style={styles.label}>Target Geography</Text>
          <Text style={styles.value}>{tier}</Text>
        </View>
        <View style={styles.row}>
          <Text style={styles.label}>Accreditation Standard</Text>
          <Text style={styles.value}>NABH 6th Edition</Text>
        </View>

        {/* 2. FINANCIAL OUTLAY (BOQ) */}
        <Text style={styles.sectionTitle}>2. Capital Expenditure (Capex)</Text>
        <View style={styles.row}>
          <Text style={styles.label}>Civil & Interiors (45%)</Text>
          <Text style={styles.value}>{formatCr(capex * 0.45)}</Text>
        </View>
        <View style={styles.row}>
          <Text style={styles.label}>MEP & Medical Gas (15%)</Text>
          <Text style={styles.value}>{formatCr(capex * 0.15)}</Text>
        </View>
        <View style={styles.row}>
          <Text style={styles.label}>Medical & Clinical Equipment (40%)</Text>
          <Text style={styles.value}>{formatCr(capex * 0.40)}</Text>
        </View>
        <View style={[styles.row, { backgroundColor: '#fdfbf0', padding: 10, marginTop: 5, borderBottomWidth: 0 }]}>
          <Text style={[styles.label, { color: '#000', fontWeight: 'bold' }]}>Total Estimated Project Cost</Text>
          <Text style={styles.highlightValue}>{formatCr(capex)}</Text>
        </View>

        {/* 3. FEASIBILITY METRICS */}
        <Text style={styles.sectionTitle}>3. Bankability & Risk Metrics (10-Year)</Text>
        <View style={styles.row}>
          <Text style={styles.label}>Average DSCR (Debt Service Coverage Ratio)</Text>
          <Text style={styles.value}>{metrics?.avgDscr?.toFixed(2) || '0.00'}x</Text>
        </View>
        <View style={styles.row}>
          <Text style={styles.label}>Stress Threshold (Worst Case DSCR)</Text>
          <Text style={styles.value}>{metrics?.worstDscr?.toFixed(2) || '0.00'}x</Text>
        </View>
        <View style={styles.row}>
          <Text style={styles.label}>Institutional Safety Probability</Text>
          <Text style={styles.value}>{metrics?.probability?.toFixed(1) || '0.0'}%</Text>
        </View>

        {/* FOOTER */}
        <Text style={styles.footer}>
          Generated by Innovate India Healthcare OS. Document ID: {project?.id || 'PROJ-DRAFT'} • Date: {new Date().toLocaleDateString()}
        </Text>

      </Page>
    </Document>
  );
};