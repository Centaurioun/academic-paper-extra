// Utility to test download functionality in the browser environment
export const testDownloadCapability = () => {
  const results = {
    blobSupport: false,
    urlSupport: false,
    downloadSupport: false,
    clickSupport: false,
    errors: [] as string[]
  };

  try {
    // Test Blob support
    new Blob(['test'], { type: 'text/plain' });
    results.blobSupport = true;
  } catch (error) {
    results.errors.push('Blob not supported');
  }

  try {
    // Test URL support
    const testBlob = new Blob(['test'], { type: 'text/plain' });
    const url = URL.createObjectURL(testBlob);
    URL.revokeObjectURL(url);
    results.urlSupport = true;
  } catch (error) {
    results.errors.push('URL.createObjectURL not supported');
  }

  try {
    // Test download attribute support
    const testLink = document.createElement('a');
    if ('download' in testLink) {
      results.downloadSupport = true;
    } else {
      results.errors.push('Download attribute not supported');
    }
  } catch (error) {
    results.errors.push('Link creation failed');
  }

  try {
    // Test programmatic click support
    const testLink = document.createElement('a');
    testLink.click();
    results.clickSupport = true;
  } catch (error) {
    results.errors.push('Programmatic click not supported');
  }

  return results;
};

export const performDownloadTest = () => {
  try {
    console.log('=== Download Capability Test ===');
    const results = testDownloadCapability();
    
    console.log('Blob Support:', results.blobSupport);
    console.log('URL Support:', results.urlSupport);
    console.log('Download Support:', results.downloadSupport);
    console.log('Click Support:', results.clickSupport);
    
    if (results.errors.length > 0) {
      console.log('Errors:', results.errors);
    }

    const allSupported = results.blobSupport && results.urlSupport && 
                        results.downloadSupport && results.clickSupport;
    
    console.log('All Download Features Supported:', allSupported);
    
    // Test actual download with simple file
    if (allSupported) {
      console.log('Attempting test download...');
      const testContent = 'Test download functionality - ' + new Date().toISOString();
      const blob = new Blob([testContent], { type: 'text/plain' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'download-test.txt';
      a.style.display = 'none';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      console.log('Test download triggered successfully');
    }
    
    return allSupported;
  } catch (error) {
    console.error('Download test failed:', error);
    return false;
  }
};